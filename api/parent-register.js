
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getDatabase } from 'firebase-admin/database'

function getFirebaseAdmin() {
  if (getApps().length) {
    return getApps()[0]
  }

  const serviceAccount = JSON.parse(
    process.env.FIREBASE_SERVICE_ACCOUNT
  )

  return initializeApp({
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

  try {
    const { name, email, phone, password } = req.body || {}

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof phone !== 'string' ||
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

    if (
      cleanName.length < 2 ||
      cleanEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      cleanPhone.length < 10 ||
      cleanPhone.length > 15 ||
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

        const savedName = String(parent.name || '')
          .trim()
          .toLowerCase()

        const savedEmail = String(parent.email || '')
          .trim()
          .toLowerCase()

        const savedPhone = String(parent.phone || '')
          .replace(/\D/g, '')

        return (
          savedName === cleanName &&
          savedEmail === cleanEmail &&
          savedPhone === cleanPhone &&
          typeof parent.studentId === 'string' &&
          parent.studentId.length > 0
        )
      }
    )

    if (matches.length !== 1) {
      return res.status(403).json({
        success: false,
        message: 'Parent details could not be verified. Contact your coaching administrator.',
      })
    }

    const [parentId, parent] = matches[0]

    if (parent.authUid) {
      return res.status(409).json({
        success: false,
        message: 'An account is already linked to this parent record.',
      })
    }

    const user = await auth.createUser({
      email: cleanEmail,
      password,
      displayName: String(parent.name).trim(),
      emailVerified: false,
      disabled: false,
    })

    try {
      await auth.setCustomUserClaims(user.uid, {
        role: 'parent',
        studentId: parent.studentId,
      })

      await database.ref(`parents/${parentId}`).update({
        authUid: user.uid,
        registeredAt: new Date().toISOString(),
      })
    } catch (error) {
      await auth.deleteUser(user.uid)
      throw error
    }

    return res.status(201).json({
      success: true,
      message: 'Account created successfully. Please verify your email.',
    })
  } catch (error) {
    console.error('Parent registration error:', error.message)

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

