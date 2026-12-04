import { HipoteseAtomica } from '../../visualizations/chapter-01/hipotese-atomica.tsx'
import { ProcessosAtomicos } from '../../visualizations/chapter-01/processos-atomicos.tsx'
import { TresEstadosAgua } from '../../visualizations/chapter-01/tres-estados-agua.tsx'
import type { Chapter } from '../types.ts'

/** Resumos originais, para substituir quando o texto de cada seção for revisto. */
export const atomosEmMovimento: Chapter = {
  number: '1',
  slug: 'capitulo-1',
  title: {
    pt: 'Átomos em movimento',
    en: 'Atoms in Motion',
  },
  sections: [
    {
      number: '1-1',
      slug: '1-introducao',
      title: { pt: 'Introdução', en: 'Introduction' },
      themes: ['atomic-hypothesis', 'motion', 'scientific-method', 'material-qualities'],
      relatedThemes: ['temperature'],
      visualization: HipoteseAtomica,
      summary: {
        pt: [
          'O capítulo abre o curso com uma ideia só, grande o bastante para carregar o resto: a matéria é feita de átomos que não ficam parados. Em vez de empilhar fatos, a aula pede que essa imagem seja usada de novo sempre que um fenômeno parecer complicado.',
          'A introdução também marca o método: observar, imaginar o que os átomos estão fazendo e só então dar nome ao que se vê. Dureza, fluidez e temperatura deixam de ser qualidades soltas e passam a ser jeitos diferentes de um mesmo conjunto de partículas se comportar.',
        ],
        en: [
          'The chapter opens the course with one idea large enough to carry the rest: matter is made of atoms that never sit still. Instead of stacking facts, the lecture asks you to reuse that picture whenever a phenomenon looks complicated.',
          'The introduction also sets the method: watch, imagine what the atoms are doing, and only then name what you see. Hardness, flow, and temperature stop being loose qualities and become different ways the same set of particles behaves.',
        ],
      },
    },
    {
      number: '1-2',
      slug: '2-materia-feita-de-atomos',
      title: { pt: 'A matéria é feita de átomos', en: 'Matter is made of atoms' },
      themes: ['atomic-hypothesis', 'water', 'states-of-matter', 'everyday-matter', 'scale'],
      relatedThemes: ['temperature', 'motion', 'material-qualities'],
      visualization: TresEstadosAgua,
      summary: {
        pt: [
          'Água, ar, ferro e o corpo são arranjos dos mesmos tipos de átomos. O que separa um sólido de um líquido, e um líquido de um gás, é o quanto essas partículas estão presas umas às outras e o quanto se agitam — não uma substância diferente em cada caso.',
          'A seção insiste na escala. Um átomo é pequeno demais para a experiência direta, então a comparação precisa ser numérica: quantos cabem numa gota e quanto espaço vazio existe entre eles num gás. Sem essa escala, a hipótese atômica fica só um nome.',
        ],
        en: [
          'Water, air, iron, and the body are arrangements of the same kinds of atoms. What separates a solid from a liquid, and a liquid from a gas, is how tightly those particles are held together and how much they move — not a different substance in each case.',
          'The section insists on scale. An atom is too small for direct experience, so the comparison has to be numerical: how many fit in a drop, and how much empty space lies between them in a gas. Without that scale, the atomic hypothesis is only a name.',
        ],
      },
    },
    {
      number: '1-3',
      slug: '3-processos-atomicos',
      title: { pt: 'Processos atômicos', en: 'Atomic processes' },
      themes: ['evaporation', 'dissolution', 'diffusion', 'temperature', 'collisions'],
      relatedThemes: ['water', 'atomic-hypothesis', 'motion'],
      visualization: ProcessosAtomicos,
      summary: {
        pt: [
          'Evaporar, dissolver e difundir parecem processos contínuos. De perto, são átomos ganhando ou perdendo a chance de escapar: uma molécula na superfície de um líquido sai quando o choque com as vizinhas entrega energia suficiente, e as que ficam estão, em média, mais lentas.',
          'Temperatura, nessa leitura, mede a agitação. Mais quente não é um fluido invisível que entra na matéria — é o mesmo conjunto de átomos se batendo com mais violência. O cotidiano vira a estatística de muitos choques.',
        ],
        en: [
          'Evaporation, dissolving, and diffusion look continuous. Up close they are atoms gaining or losing the chance to escape: a molecule at the surface of a liquid leaves when a collision with its neighbors hands it enough energy, and the ones that stay are, on average, slower.',
          'Temperature, in this reading, measures the agitation. Hotter is not an invisible fluid entering matter — it is the same set of atoms colliding more violently. Everyday processes become the statistics of many collisions.',
        ],
      },
    },
    {
      number: '1-4',
      slug: '4-reacoes-quimicas',
      title: { pt: 'Reações químicas', en: 'Chemical reactions' },
      themes: ['chemical-reactions'],
      relatedThemes: ['dissolution', 'atomic-hypothesis'],
      summary: {
        pt: [
          'Uma reação química rearranja átomos que já estavam lá. Queimar, enferrujar ou dissolver um sal troca os parceiros entre as partículas e, com isso, muda cor, cheiro e resistência, sem criar nem destruir átomos.',
          'O capítulo fecha nesse ponto porque ele amarra a hipótese inicial. Se a matéria é átomos em movimento, a química não é um segundo mundo ao lado da física: é o que acontece quando esses átomos se encontram e formam combinações novas.',
        ],
        en: [
          'A chemical reaction rearranges atoms that were already there. Burning, rusting, or dissolving a salt swaps partners among the particles and, with that, changes color, smell, and strength, without creating or destroying atoms.',
          'The chapter ends here because it ties the opening hypothesis shut. If matter is atoms in motion, chemistry is not a second world beside physics: it is what happens when those atoms meet and form new combinations.',
        ],
      },
    },
  ],
}
