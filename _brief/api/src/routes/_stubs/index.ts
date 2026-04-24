import { Hono } from 'hono'

function stub(domainName: string): Hono {
  const app = new Hono()
  app.all('*', (c) =>
    c.json(
      {
        error: 'NOT_IMPLEMENTED',
        message: `Domain ${domainName} belum diimplementasikan. Coming soon.`,
      },
      501
    )
  )
  return app
}

export const financeStub = stub('Finance')
export const commerceStub = stub('Commerce')
export const akademikStub = stub('Akademik')
export const boardingStub = stub('Boarding')
export const hrStub = stub('HR/SDM')
export const asetStub = stub('Manajemen Aset')
export const kdsStub = stub('KDS')
export const cmsStub = stub('CMS')
