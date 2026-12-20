import {grade} from './checks.mjs'
self.onmessage=({data})=>self.postMessage(grade(data.id,data.code))
