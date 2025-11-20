import { NextRequest, NextResponse } from 'next/server'

const DEFAULT_GATEWAY =
  process.env.NEXT_PUBLIC_PINATA_GATEWAY || 'https://gateway.pinata.cloud/ipfs/'

const FALLBACK_GATEWAYS = [
  DEFAULT_GATEWAY,
  'https://w3s.link/ipfs/',
  'https://ipfs.io/ipfs/',
  'https://cloudflare-ipfs.com/ipfs/',
]

const normalizeGateway = (gateway: string) =>
  gateway.endsWith('/') ? gateway : `${gateway}/`

const buildCandidateUrls = (rawUri: string): string[] => {
  const uri = rawUri.trim()
  const candidates = new Set<string>()

  const addIpfsCandidates = (path: string) => {
    for (const gateway of FALLBACK_GATEWAYS) {
      candidates.add(`${normalizeGateway(gateway)}${path}`)
    }
  }

  if (/^ipfs:\/\//i.test(uri)) {
    const path = uri.replace(/^ipfs:\/\//i, '')
    addIpfsCandidates(path)
  } else if (/^https?:\/\/(gateway\.pinata\.cloud|ipfs\.io|cloudflare-ipfs\.com|w3s\.link)\/ipfs\//i.test(uri)) {
    const path = uri.replace(/^https?:\/\/[^/]+\/ipfs\//i, '')
    candidates.add(uri)
    addIpfsCandidates(path)
  } else if (/^https?:\/\//i.test(uri)) {
    candidates.add(uri)
  } else if (uri) {
    // CID 또는 상대 경로 형태
    addIpfsCandidates(uri)
  }

  return Array.from(candidates)
}

export async function GET(request: NextRequest) {
  const uri = request.nextUrl.searchParams.get('uri')

  if (!uri) {
    return NextResponse.json({ error: 'uri 파라미터가 필요합니다.' }, { status: 400 })
  }

  const candidates = buildCandidateUrls(uri)

  const errors: Array<{ url: string; message: string }> = []

  for (const url of candidates) {
    try {
      const response = await fetch(url, { cache: 'no-store' })

      if (!response.ok) {
        errors.push({ url, message: `HTTP ${response.status}` })
        continue
      }

      const contentType = response.headers.get('content-type') || ''
      if (!contentType.includes('application/json')) {
        errors.push({ url, message: `지원하지 않는 콘텐츠 타입: ${contentType}` })
        continue
      }

      const data = await response.json()
      return NextResponse.json({ data, source: url })
    } catch (error: any) {
      errors.push({ url, message: error?.message || '요청 실패' })
    }
  }

  return NextResponse.json(
    {
      error: '메타데이터를 가져오지 못했습니다.',
      details: errors,
    },
    { status: 502 }
  )
}

