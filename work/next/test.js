import {studio} from './render.js'
let st=studio(document.querySelector('canvas'))
window.look=(cam,w=1366,h=820,s=0,t=1.2,tile=null)=>{st.size(w,h);st.draw(cam,t,s,tile);return document.querySelector('canvas').toDataURL('image/jpeg',window.scrollPrint?.984:.942)}
