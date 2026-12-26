// A signed field defines the crown and the two tapered roots.
const clamp = x => Math.max(0, Math.min(1, x))
function blend(a, b, radius) {
  const overlap = Math.max(0, radius - Math.abs(a - b))
  return Math.min(a, b) - overlap * overlap / (4 * radius)
}

function tooth(x, y, z, mode) {
  const side = Math.abs(x)
  const depth = Math.abs(z)
  const height = y - .68
  const width = 1.12 - .15 * height * height
  const groove = Math.exp(-13 * x * x) + .85 * Math.exp(-14 * z * z)
  const top = height + .18 * groove * clamp(height * 1.5)
  const crown = (Math.pow(side / width, 3.3) + Math.pow(depth / (width * .94), 3.3)
    + Math.pow(Math.abs(top / .92), 3.3) - 1) * .32
    + .065 * groove * clamp(height + .62)
  if (mode === 2) {
    const thread = .053 * Math.cos(37 * y + Math.atan2(z, x))
    const radius = .39 + .095 * clamp(y + 1.3) + thread * clamp(-y * 4)
    const screw = Math.max(Math.hypot(x, z) - radius, -1.56 - y, y - .2)
    return blend(crown, screw, .1)
  }
  const t = clamp((.27 - y) / 1.83)
  const center = .49 + .24 * Math.sin(2.65 * t) - .115 * t + .07 * x * t
  const offset = side - center
  const radius = .54 - .36 * t
  const root = Math.sqrt(offset * offset + 1.32 * z * z
    + Math.pow(Math.max(0, -y - 1.35 + .085 * x, y - .22), 2)) - radius
  return blend(crown, root, .32)
}

// Surface nets place a shared vertex in each grid cell crossed by the surface.
function mesh(mode) {
  const n = mode === 2 ? 124 : 88
  const stride = n * n, step = 3.6 / n
  const field = new Float32Array(n * stride)
  const indices = new Int32Array(field.length)
  const vertices = [], faces = []
  const corners = [0, 1, n, n+1, stride, stride+1, stride+n, stride+n+1]
  const axes = [1, n, stride]
  function point(i) {
    return [(i % n)*step-1.8, (Math.floor(i/n)%n)*step-1.8, Math.floor(i/stride)*step-1.8]
  }
  for (let i = 0; i < field.length; i++) {
    const [x,y,z] = point(i)
    field[i] = tooth(x,y,z,mode)
  }
  for (let i = 0; i < field.length-stride-n-1; i++) {
    const inside = field[i] < 0
    if (corners.every(offset => (field[i+offset] < 0) === inside)) continue
    const p = point(i)
    const sum = [0,0,0]
    let count = 0
    for (let k = 0; k < 8; k++) {
      for (let axis = 0; axis < 3; axis++) {
        if (k & (1 << axis)) continue
        const a = field[i+corners[k]], b = field[i+corners[k]+axes[axis]]
        if ((a < 0) === (b < 0)) continue
        for (let j = 0; j < 3; j++) sum[j] += (k >> j) & 1
        sum[axis] += a/(a-b)
        count++
      }
    }
    const [x,y,z] = p.map((v,j) => v + step * sum[j]/count)
    const h = .009
    const dx = tooth(x+h,y,z,mode)-tooth(x-h,y,z,mode)
    const dy = tooth(x,y+h,z,mode)-tooth(x,y-h,z,mode)
    const dz = tooth(x,y,z+h,mode)-tooth(x,y,z-h,mode)
    const length = Math.hypot(dx,dy,dz)
    const shade = 1 - .35 * Math.exp(-7*x*x) * clamp(-y*2+.1) * clamp(1.6+y)
      - .18 * Math.exp(-22*x*x) * clamp(y+.35)
    const veneer = clamp((y + .06 - .09*Math.cos(x*4))*22) * clamp((z-.15)*12)
    const material = mode === 2 && y < -.21 ? 2 : mode === 1 ? veneer : 0
    indices[i] = vertices.length
    vertices.push([x,y,z,dx/length,dy/length,dz/length,shade,material])
    for (let j = 0; j < 3; j++) {
      if ((field[i+axes[j]] < 0) === inside) continue
      const a = axes[(j+1)%3], b = axes[(j+2)%3]
      const v = indices[i], u = indices[i-a], w = indices[i-b], opposite = indices[i-a-b]
      faces.push(v,u,opposite,v,opposite,w)
    }
  }
  return {vertices,faces}
}

// Studio lighting sampled from the reflected view vector.
function light(x,y,z,shade,material) {
  const rx = 2*x*z, ry = 2*y*z
  const key = clamp(.42 - .38*x + .43*y + .3*z)
  const rim = (1-z)**3
  const strip = Math.exp(-48*(rx+.64)**2 - 5*(ry-.48)**2)
  const shine = 48*strip + 110*strip**5 + 90*Math.exp(-90*(rx-.85)**2-5*(ry-.12)**2)
    + 38*Math.exp(-22*(ry-.92)**2)
  const shadow = 1 - .18 * Math.exp(-7*(rx-.38)**2-3*(ry+.51)**2)
  const base = (158 + 73*key + 66*rim)*shade*shadow
  if (material === 2) return [base*.64+shine,base*.68+shine,base*.7+shine]
  const reflected = 1 - Math.exp(-shine/100)
  const porcelain = base + (255-base)*reflected
  return [porcelain+9*(1-material),porcelain*(1-.14*material)+5*(1-material),
    porcelain*(1-.36*material)+3*key*(1-material)]
}

// Use model coordinates so the highlighted anatomy turns with the tooth.
function featureWeight(mode, feature, x, y, z, material) {
  if (feature === 1) return clamp((-y - .14) * 8)
  if (feature === 3) {
    const boundary = mode === 1 ? -.06 + .09 * Math.cos(x * 4) : -.18
    return clamp(1 - Math.abs(y - boundary) * 6) * (mode === 1 ? clamp((z - .1) * 10) : 1)
  }
  if (feature === 2) {
    if (mode === 1) return material * clamp(1 - Math.abs(x + .35) * 2) * clamp(1 - Math.abs(y - .75) * 2)
    return clamp((y - 1.1) * 4) * (mode === 0 ? clamp((-x + .1) * 4) : 1)
  }
  return mode === 1 ? material : clamp((y + .14) * 6)
}

const models = []
export function render(size, yaw, pitch, mode, feature = null) {
  const {vertices,faces} = models[mode] ??= mesh(mode)
  const pixels = new Uint8ClampedArray(size*size*4)
  const depth = new Float32Array(size*size).fill(-10)
  const c = Math.cos(yaw), s = Math.sin(yaw), a = Math.cos(pitch), b = Math.sin(pitch)
  const tilt = -.22
  const ct = Math.cos(tilt), st = Math.sin(tilt)
  const scale = size/3.85
  const projected = vertices.map(([x,y,z,nx,ny,nz,shade,material]) => {
    const px = c*x+s*z, pz = c*z-s*x
    const py = a*y-b*pz
    const vx = c*nx+s*nz, vz = c*nz-s*nx
    const vy = a*ny-b*vz
    const normal = b*ny+a*vz
    const color = light(ct*vx-st*vy,st*vx+ct*vy,normal,shade,material)
    if (feature !== null) {
      const weight = featureWeight(mode, feature, x, y, z, material)
      color[0] *= 1 - .64 * weight
      color[1] *= 1 - .11 * weight
      color[2] *= 1 - .2 * weight
    }
    return [size/2+scale*(ct*px-st*py),size/2-scale*(st*px+ct*py),b*y+a*pz,...color]
  })
  for (let i = 0; i < faces.length; i+=3) {
    const p = projected[faces[i]], q = projected[faces[i+1]], r = projected[faces[i+2]]
    const ux = q[0]-p[0], uy = q[1]-p[1], vx = r[0]-p[0], vy = r[1]-p[1]
    const area = ux*vy-uy*vx
    if (!area) continue
    const right = Math.min(size-1,Math.max(p[0],q[0],r[0]))
    const bottom = Math.min(size-1,Math.max(p[1],q[1],r[1]))
    const left = Math.max(0,Math.ceil(Math.min(p[0],q[0],r[0])))
    for (let y = Math.max(0,Math.ceil(Math.min(p[1],q[1],r[1]))); y<=bottom; y++) {
      for (let x = left; x<=right; x++) {
        const u = ((x-p[0])*vy-(y-p[1])*vx)/area
        const v = ((y-p[1])*ux-(x-p[0])*uy)/area
        const w = 1-u-v
        if (u<0 || v<0 || w<0) continue
        const index = y*size+x
        const z = p[2]*w+q[2]*u+r[2]*v
        if (depth[index]>=z) continue
        depth[index] = z
        for (let k=0;k<3;k++) pixels[index*4+k] = p[k+3]*w+q[k+3]*u+r[k+3]*v
        pixels[index*4+3] = 255
      }
    }
  }
  return pixels
}
