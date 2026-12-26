import { createClient } from '@sanity/client'
import { NextResponse } from 'next/server'

const sanity = createClient({
  projectId: process.env.SANITY_PROJECT_ID!,
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2026-01-01',
  token: process.env.SANITY_WRITE_TOKEN!,
  useCdn: false,
})

export async function POST(req: Request) {
  const formData = await req.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())

  const asset = await sanity.assets.upload('image', buffer, {
    filename: file.name,
    contentType: file.type,
  })

  return NextResponse.json({
    id: asset._id,
    url: asset.url,
  })
}
