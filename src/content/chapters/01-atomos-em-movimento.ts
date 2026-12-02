import type { Chapter } from '../types.ts'

/** Resumos originais, para substituir quando o texto de cada seção for revisto. */
export const atomosEmMovimento: Chapter = {
  number: '1',
  slug: 'capitulo-1',
  title: 'Átomos em movimento',
  sections: [
    {
      number: '1-1',
      slug: '1-introducao',
      title: 'Introdução',
      summary: [
        'O capítulo abre o curso com uma ideia só, grande o bastante para carregar o resto: a matéria é feita de átomos que não ficam parados. Em vez de empilhar fatos, a aula pede que essa imagem seja usada de novo sempre que um fenômeno parecer complicado.',
        'A introdução também marca o método: observar, imaginar o que os átomos estão fazendo e só então dar nome ao que se vê. Dureza, fluidez e temperatura deixam de ser qualidades soltas e passam a ser jeitos diferentes de um mesmo conjunto de partículas se comportar.',
      ],
    },
    {
      number: '1-2',
      slug: '2-materia-feita-de-atomos',
      title: 'A matéria é feita de átomos',
      summary: [
        'Água, ar, ferro e o corpo são arranjos dos mesmos tipos de átomos. O que separa um sólido de um líquido, e um líquido de um gás, é o quanto essas partículas estão presas umas às outras e o quanto se agitam — não uma substância diferente em cada caso.',
        'A seção insiste na escala. Um átomo é pequeno demais para a experiência direta, então a comparação precisa ser numérica: quantos cabem numa gota e quanto espaço vazio existe entre eles num gás. Sem essa escala, a hipótese atômica fica só um nome.',
      ],
    },
    {
      number: '1-3',
      slug: '3-processos-atomicos',
      title: 'Processos atômicos',
      summary: [
        'Evaporar, dissolver e difundir parecem processos contínuos. De perto, são átomos ganhando ou perdendo a chance de escapar: uma molécula na superfície de um líquido sai quando o choque com as vizinhas entrega energia suficiente, e as que ficam estão, em média, mais lentas.',
        'Temperatura, nessa leitura, mede a agitação. Mais quente não é um fluido invisível que entra na matéria — é o mesmo conjunto de átomos se batendo com mais violência. O cotidiano vira a estatística de muitos choques.',
      ],
    },
    {
      number: '1-4',
      slug: '4-reacoes-quimicas',
      title: 'Reações químicas',
      summary: [
        'Uma reação química rearranja átomos que já estavam lá. Queimar, enferrujar ou dissolver um sal troca os parceiros entre as partículas e, com isso, muda cor, cheiro e resistência, sem criar nem destruir átomos.',
        'O capítulo fecha nesse ponto porque ele amarra a hipótese inicial. Se a matéria é átomos em movimento, a química não é um segundo mundo ao lado da física: é o que acontece quando esses átomos se encontram e formam combinações novas.',
      ],
    },
  ],
}
