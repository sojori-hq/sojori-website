import { NextRequest, NextResponse } from 'next/server';
import { normalizeDemoBackendResponse } from '@/lib/demoApiResponse';
import { getDemoServiceBaseUrl, getDemoProxyFailureMessage } from '@/lib/getDemoServiceBaseUrl';
import { demoProxyFetch, devFetchDetailForDemo } from '@/lib/demoProxyFetch';
import { modeTest } from '@/lib/demoTestServeur';

/**
 * POST /api/v1/demo/labs
 * Proxy → srv-crm (`/api/v1/demo/labs`) : une demande « Sojori Labs » (la tâche qui fait perdre du temps à l'équipe d'un hôtel)
 * devient un lead typé `labs` dans le pipeline « Vente Sojori ». Validation, anti-abus et doublons : côté srv-crm.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Corps JSON invalide' }, { status: 400 });
  }

  // Mode test (aperçus et local, jamais en production) : on répond sans appeler le CRM.
  if (modeTest(request)) {
    return NextResponse.json({ success: true, data: { recue: true, test: true } }, { status: 201 });
  }

  try {
    const response = await demoProxyFetch(`${getDemoServiceBaseUrl()}/api/v1/demo/labs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // L'IP du visiteur : la limite de srv-crm (10 demandes par heure) se compte par visiteur.
        'x-forwarded-for': request.headers.get('x-forwarded-for') || '',
        'user-agent': request.headers.get('user-agent') || '',
      },
      body: JSON.stringify(body),
    });

    let raw: unknown;
    try {
      raw = await response.json();
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON from demo service' }, { status: 502 });
    }
    return NextResponse.json(normalizeDemoBackendResponse(raw), { status: response.status });
  } catch (error: unknown) {
    console.error('Error proxying labs request:', error);
    return NextResponse.json(
      { success: false, error: `${getDemoProxyFailureMessage()}${devFetchDetailForDemo(error)}` },
      { status: 500 },
    );
  }
}
