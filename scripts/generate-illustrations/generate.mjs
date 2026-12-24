import { createServer } from 'node:http'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import { collection } from './collection.mjs'
import { startBrowser } from './browser.mjs'

const root=fileURLToPath(new URL('../../',import.meta.url))
const directory='scripts/generate-illustrations'
const saveMaster=process.argv.includes('--masters')
const selected=process.argv.slice(2).filter((arg)=>arg!=='--masters')
const entries=selected.length?collection.filter((item)=>selected.includes(item.id)):collection
if (!entries.length || entries.length!==new Set(selected.length?selected:collection.map(({id})=>id)).size) {
  throw new Error('Check the requested model IDs for missing or duplicate assets.')
}

const page=`<!doctype html><html><meta charset="utf-8"><script type="importmap">{
"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}
}</script><script type="module" src="/${directory}/studio-renderer.mjs"></script></html>`
const server=createServer(async (request,response)=>{
  const pathname=new URL(request.url,'http://localhost').pathname
  if(pathname==='/'){
    response.writeHead(200,{'content-type':'text/html'}).end(page)
    return
  }
  const file=resolve(root,`.${pathname}`)
  if (!file.startsWith(resolve(root)+sep) || !/^\/(scripts\/generate-illustrations|node_modules\/three)\//.test(pathname)){
    response.writeHead(404).end()
    return
  }
  try {
    response.writeHead(200,{'content-type':'application/javascript'}).end(await readFile(file))
  } catch {
    response.end()
  }
})
await new Promise((ready)=>server.listen(0,'127.0.0.1',ready))
let browser
try {
  browser=await startBrowser()
  let browserError
  await browser.send('Runtime.enable')
  browser.on('Runtime.exceptionThrown',({exceptionDetails})=>{
    browserError=exceptionDetails.exception?.description||exceptionDetails.text
  })
  await browser.send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/`})
  for(let i=0;i<250;i++){
    if(browserError) throw new Error(browserError)
    if(await browser.evaluate('typeof window.renderIllustration === "function"')) break
    if(i===249) throw new Error('The illustration renderer did not initialize.')
    await delay(50)
  }
  const registryPath=resolve(root,'src/engine/illustrations.json')
  const found=selected.length?JSON.parse(await readFile(registryPath,'utf8').catch(()=>'[]')):[]
  const registry=new Map(found.map((entry)=>[entry.id,entry]))
  for(const {id} of entries){
    const {image,large,master,metadata}=await browser.evaluate(`window.renderIllustration(${JSON.stringify(id)},${saveMaster})`)
    const target=resolve(root,'public',metadata.path)
    await mkdir(dirname(target),{recursive:true})
    await writeFile(target,Buffer.from(image,'base64'))
    await writeFile(target.replace(/\.webp$/,'@2x.webp'),Buffer.from(large,'base64'))
    if(master){
      const masterDir=resolve(root,'artwork','masters',metadata.category)
      await mkdir(masterDir,{recursive:true})
      await writeFile(resolve(masterDir,`${id}.png`),Buffer.from(master,'base64'))
    }
    registry.set(id,metadata)
    console.log(`Rendered ${metadata.category}/${id}`)
  }
  await writeFile(registryPath,`${JSON.stringify([...registry.values()],null,2)}\n`)
} finally {
  await browser?.close()
  server.close()
}

