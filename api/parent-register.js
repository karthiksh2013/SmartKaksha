import process from 'node:process'

import { randomUUID } from 'node:crypto'
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getDatabase } from 'firebase-admin/database'

function getFirebaseAdmin() {
  if (getApps().length) return

  const serviceAccount = JSON.parse(
    process.env.FIREBASE_SERVICE_ACCOUNT
  )

  initializeApp({
    credential: cert(serviceAccount),
    databaseURL: process.env.FIREBASE_DATABASE_URL,
  })
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Method not allowed.',
    })
  }

  let createdUid = null
  let claimedParentId = null
  let claimToken = null

  try {
    const { name, email, phone, childName, password } =
      req.body || {}

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof phone !== 'string' ||
      typeof childName !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid registration details.',
      })
    }

    const cleanName = name.trim().toLowerCase()
    const cleanEmail = email.trim().toLowerCase()
    const cleanPhone = phone.replace(/\D/g, '')
    const cleanChildName = childName.trim().toLowerCase()

    if (
      cleanName.length < 2 ||
      cleanEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      cleanPhone.length < 10 ||
      cleanPhone.length > 15 ||
      cleanChildName.length < 2 ||
      password.length < 8 ||
      password.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter valid details. Password must be at least 8 characters.',
      })
    }

    getFirebaseAdmin()

    const auth = getAuth()
    const database = getDatabase()

    const snapshot = await database.ref('parents').get()
    const parents = snapshot.val() || {}

    const matches = Object.entries(parents).filter(
      ([, parent]) => {
        if (!parent || typeof parent !== 'object') return false

        return (
          String(parent.name || '').trim().toLowerCase() === cleanName &&
          String(parent.email || '').trim().toLowerCase() === cleanEmail &&
          String(parent.phone || '').replace(/\D/g, '') === cleanPhone &&
          String(parent.studentName || '').trim().toLowerCase() === cleanChildName &&
          typeof parent.studentId === 'string' &&
          parent.studentId.length > 0
        )
      }
    )

    if (matches.length !== 1) {
      return res.status(403).json({
        success: false,
        message: 'Details could not be verified. Contact your coaching administrator.',
      })
    }

    const [parentId] = matches
    const parentRef = database.ref(`parents/${parentId}`)

    claimToken = randomUUID()

    const claimResult = await parentRef.transaction((parent) => {
      if (
        !parent ||
        parent.authUid ||
        parent.registrationPending
      ) {
        return
      }

      return {
        ...parent,
        registrationPending: claimToken,
      }
    })

    if (!claimResult.committed) {
      return res.status(409).json({
        success: false,
        message: 'This parent record is already being registered or linked.',
      })
    }

    claimedParentId = parentId

    const parent = claimResult.snapshot.val()

    const user = await auth.createUser({
      email: cleanEmail,
      password,
      displayName: String(parent.name).trim(),
      emailVerified: false,
      disabled: false,
    })

    createdUid = user.uid

    await auth.setCustomUserClaims(user.uid, {
      role: 'parent',
      studentId: parent.studentId,
    })

    await parentRef.update({
      authUid: user.uid,
      registeredAt: new Date().toISOString(),
      registrationPending: null,
    })

    claimedParentId = null

    return res.status(201).json({
      success: true,
      message: 'Account created successfully. Email verification is required.',
    })
  } catch (error) {
    console.error('Parent registration error:', error.message)

    if (createdUid) {
      try {
        await getAuth().deleteUser(createdUid)
      } catch (cleanupError) {
        console.error('User cleanup failed:', cleanupError.message)
      }
    }

    if (claimedParentId && claimToken) {
      try {
        const database = getDatabase()
        const parentRef = database.ref(`parents/${claimedParentId}`)

        await parentRef.transaction((parent) => {
          if (parent?.registrationPending === claimToken) {
            return {
              ...parent,
              registrationPending: null,
            }
          }
          return
        })
      } catch (cleanupError) {
        console.error('Registration claim cleanup failed:', cleanupError.message)
      }
    }

    if (error.code === 'auth/email-already-exists') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again later.',
    })
  }
}
