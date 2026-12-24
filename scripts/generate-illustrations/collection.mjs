import { technology, creativeTools } from './tools.mjs'
import { studio, digitalCreativity } from './studio.mjs'
import { everyday, nature } from './life.mjs'
import { playful, sculptures } from './objects.mjs'
import { music, food } from './collectibles.mjs'
import { animals } from './animals.mjs'
import { abstract, crayon, daily, fantasy, garden } from './handmade.mjs'

const select = (entries, ...ids) => ids.map((id) => {
  const design = entries.find((entry) => entry.id === id)
  if (!design) throw new Error(`The illustration "${id}" is missing.`)
  return design
})

const initial = new Set([
  'laptop', 'headphones', 'camera', 'strawberry', 'croissant', 'cloud', 'cat', 'octopus',
  'sneaker', 'rocket', 'saturn', 'wool-knot', 'knitted-heart', 'doughnut', 'chair', 'sunflower',
])

const materialDesign = {
  headphones: { material:'wool', finishMaterials:{ cream:'fabric', silver:'clay' } },
  mouse: { material:'fabric', finishMaterials:{ coral:'clay', teal:'clay' } },
  smartwatch: { finishMaterials:{ rose:'fabric' } },
  crayon: { material:'clay' },
  'table-lamp': { finishMaterials:{ coral:'fabric' } },
  'floor-lamp': { finishMaterials:{ moss:'fabric' } },
  chair: { finishMaterials:{ coral:'fabric', rose:'fabric' }, flexibility:.40 },
  'flower-vase': { finishMaterials:{ white:'felt', rose:'felt', green:'felt', yellow:'felt' } },
  beanbag: { material:'fabric' },
  microphone: { finishMaterials:{ moss:'fabric', teal:'fabric' } },
  strawberry: { material:'felt' },
  mushroom: { material:'felt' },
  sunflower: { material:'felt', finishMaterials:{ brown:'wool' } },
  cloud: { material:'felt' },
  butterfly: { material:'felt' },
  leaf: { material:'felt' },
  tulip: { material:'felt' },
  tree: { material:'felt', finishMaterials:{ brown:'clay' } },
  duck: { material:'felt' },
  sneaker: { material:'fabric', finishMaterials:{ cream:'clay', ink:'clay' } },
  backpack: { material:'fabric', finishMaterials:{ yellow:'clay' } },
  umbrella: { material:'fabric', finishMaterials:{ brown:'clay', silver:'clay' } },
  'water-bottle': { finishMaterials:{ moss:'fabric' } },
  rocket: { material:'fabric', finishMaterials:{ blue:'clay', violet:'clay' } },
  saturn: { material:'wool', finishMaterials:{ violet:'fabric', lilac:'fabric' } },
  'paper-plane': { material:'fabric' },
  dinosaur: { material:'felt' },
  'wool-knot': { material:'wool' },
  'checkerboard-cube': { material:'fabric' },
  'twisted-ribbon': { material:'fabric' },
  'soft-arch': { material:'fabric', finishMaterials:{ sand:'clay', violet:'clay' } },
  'inflated-star': { material:'fabric' },
}

const name = (design, id, label) => ({ ...design, id, name:label })
const [camera,microphone,robot] = select(digitalCreativity,'digital-camera','microphone','robot')
const [cup,record] = select(everyday,'coffee-mug','vinyl-record')
const [leaf,strawberry,mushroom] = select(nature,'monstera','strawberry','mushroom')
const [saturn,duck,dinosaur] = select(playful,'ringed-planet','rubber-duck','toy-dinosaur')
const [knot,spiral,ribbon,arch,star,blob] = select(sculptures,'ceramic-knot','spiral','silk-ribbon','arch','four-point-star','abstract-blob')

const categories = {
  technology,
  'creative-tools': [...creativeTools,crayon],
  studio,
  'photo-and-music': [name(camera,'camera','Clay camera'),microphone,record,...music],
  food: [strawberry,name(cup,'coffee-cup','Coffee cup'),mushroom,...food],
  nature: [...nature.filter(({id})=>!['monstera','strawberry','mushroom'].includes(id)),
    name(leaf,'leaf','Monstera leaf'),...garden],
  animals: [name(duck,'duck','Felt duck'),...animals],
  everyday: [...everyday.filter(({id})=>!['coffee-mug','vinyl-record'].includes(id)),...daily],
  imagination: [...select(playful,'rocket','paper-plane'),name(saturn,'saturn','Knitted Saturn'),
    name(dinosaur,'dinosaur','Felt dinosaur'),robot,...fantasy],
  'abstract-art': [name(knot,'wool-knot','Wool knot'),name(spiral,'clay-spiral','Clay spiral'),
    ...select(sculptures,'checkerboard-cube'),name(ribbon,'twisted-ribbon','Twisted ribbon'),
    name(arch,'soft-arch','Soft arch'),name(star,'inflated-star','Inflated star'),
    name(blob,'ceramic-blob','Ceramic blob'),...abstract],
}

for (const [category, designs] of Object.entries(categories)) {
  if (designs.length !== 10) throw new Error(`${category} must have ten illustrations.`)
}

export const collection = Object.entries(categories).flatMap(([category, designs]) =>
  designs.map((design) => ({
    category,
    material:'clay',
    ...design,
    ...materialDesign[design.id],
    priority:initial.has(design.id) ? 1 : 2,
  })),
)
