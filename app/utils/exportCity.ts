export async function saveCity(scene:SVGSVGElement, date:string, night:boolean){
  const copy=scene.cloneNode(true) as SVGSVGElement
  copy.setAttribute('xmlns','http://www.w3.org/2000/svg')
  copy.setAttribute('width','3840')
  copy.setAttribute('height','2160')
  copy.setAttribute('viewBox','0 -11 680 382.5')
  copy.querySelectorAll('animate,animateTransform').forEach(e=>e.remove())
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}))
  try {
    const image=new Image()
    image.src=url
    await image.decode()
    const canvas=document.createElement('canvas')
    canvas.width=3840; canvas.height=2160
    const ctx=canvas.getContext('2d')!
    ctx.fillStyle=night?'#101924':'#f5f4f0'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(image,0,0)
    ctx.fillStyle=night?'#ffe8b7':'#212429'
    ctx.font='bold 52px monospace'
    ctx.fillText('KW.',136,2010)
    ctx.font='36px monospace'
    ctx.textAlign='right'
    ctx.fillText('kengwang  /  '+date,3690,2010)
    const data=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'))
    if(!data)throw Error('PNG')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(data)
    a.download='kengwang-'+date+(night?'-night':'')+'.png'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  } finally { URL.revokeObjectURL(url) }
}
