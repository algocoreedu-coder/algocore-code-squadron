// Student work is plain text, never a script, link, HTML or an asserted test score.
import {missions} from './missions.mjs'
export const label=id=>'Code-Squadron-Q'+String(id+1).padStart(2,'0')
export function formatWork(id,source){
  if(!Number.isInteger(id)||!missions[id])throw Error('Không tìm thấy đề.')
  if(!source.trim())throw Error('Hãy nhập bài làm trước.')
  if(source.length>10000)throw Error('Bài quá dài, tối đa 10 000 ký tự.')
  if(/sk-[a-zA-Z0-9_-]{14,}|[\w.+-]+@[\w.-]+\.\w+/.test(source))throw Error('Xoá khóa hoặc địa chỉ email khỏi bài làm.')
  return label(id)+' · '+missions[id].title+'\n'+source
}
export function readWork(raw){
  const body=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim()
  const match=body.match(/^Code-Squadron-Q(\d\d) · ([^\n]+)\n([\s\S]+)$/)
  if(!match)throw Error('Cần tệp .txt hoặc toàn bộ nội dung có dòng đầu Code-Squadron-Q…')
  const id=Number(match[1])-1,code=match[3]
  if(!missions[id]||match[2]!==missions[id].title)throw Error('Mã đề và tên bài không khớp.')
  formatWork(id,code)
  return {id,code}
}
export function downloadText(filename,text){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}))
  link.download=filename
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
