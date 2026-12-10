/** Metadados técnicos mínimos do catálogo oficial. Não inclui PDFs nem guias completos. */
export interface OfficialResourceMetadata {
  id: string;
  name: string;
  front: string;
  format: "Jogo" | "Baralho" | "Atividade" | "Recurso visual";
  commercialAge: string;
  adaptationBands: string[];
  objective: string;
  situations: string;
  accessPlan: string;
  baseMode: string;
  interactiveCandidates: string[];
  componentStatus: string;
}

/** O catálogo não autoriza por si só a distribuição dos materiais comerciais. */
export const officialResourceStatus = "Metadados em preparação; materiais pendentes de revisão e liberação comercial.";

export const officialResources: OfficialResourceMetadata[] = [
  {
    "id": "REC-01",
    "name": "Cartas de situações",
    "front": "Tolerância à frustração",
    "format": "Baralho",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Apoio lúdico para explorar possibilidades diante de contratempos fictícios. Não é instrumento de avaliação, medida de tolerância ou tarefa com resposta correta.",
    "situations": "Pode ser considerado quando uma conversa por meio de situações imaginadas parecer mais acessível do que falar diretamente de uma experiência. A pertinência depende do momento, da relação e do julgamento da profissional.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [
      "DigitalDeck"
    ],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-02",
    "name": "Jogo das tentativas",
    "front": "Tolerância à frustração",
    "format": "Jogo",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Jogo cooperativo opcional para experimentar ações breves e escolhas diante de um desafio de baixa demanda. Não mede tolerância à frustração nem promete desenvolvimento de habilidade.",
    "situations": "Pode ser considerado para iniciar uma atividade lúdica, explorar pedido de ajuda ou escolha entre fazer, observar, pausar, mudar ou passar. Evite se a brincadeira não for adequada ao estado ou preferência da criança.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-03",
    "name": "Trilha das alternativas",
    "front": "Tolerância à frustração",
    "format": "Jogo",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Explorar alternativas diante de uma tentativa difícil por meio de seis estações opcionais, mantendo a possibilidade de mudar de ideia ou parar.",
    "situations": "Quando uma tarefa ou brincadeira encontrar um obstáculo e a criança puder examinar outras formas de continuar, observar ou encerrar.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-04",
    "name": "Quebra-cabeça por etapas",
    "front": "Tolerância à frustração",
    "format": "Atividade",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Oferecer uma superfície flexível para organizar peças ou ideias em partes escolhidas pela criança.",
    "situations": "Quando a criança demonstrar interesse por montar, organizar ou imaginar um desafio com etapas ajustáveis.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-05",
    "name": "História em aberto",
    "front": "Tolerância à frustração",
    "format": "Atividade",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Convidar a criar uma história com diferentes possibilidades de continuação, sem exigir solução ou final positivo.",
    "situations": "Quando narrativas fictícias forem uma forma confortável de brincar ou conversar.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-06",
    "name": "Cartões de pausa",
    "front": "Tolerância à frustração",
    "format": "Baralho",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Disponibilizar formas visuais de comunicar pausa, continuidade e retorno, de acordo com a situação e a preferência da criança.",
    "situations": "Quando um apoio visual de comunicação puder ser útil e a pausa estiver realmente disponível.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-07",
    "name": "Meu plano",
    "front": "Tolerância à frustração",
    "format": "Atividade",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Atividade visual para apoiar a escolha compartilhada de um próximo passo, apoio possível ou alternativa. O preenchimento é opcional e o plano pode mudar.",
    "situations": "Pode ser considerado diante de tarefa ou brincadeira escolhida/aceita pela criança quando um mapa visual for pertinente. Não usar como contrato de obediência ou prova de conclusão.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [
      "FillableDocument"
    ],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-08",
    "name": "Registro visual",
    "front": "Tolerância à frustração",
    "format": "Ferramenta visual",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Organizar visualmente observações que a profissional decidir registrar, sem transformar a folha em escala ou julgamento.",
    "situations": "Quando um apoio visual de anotação for pertinente ao trabalho profissional.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-09",
    "name": "Cartas de emoções",
    "front": "Raiva e regulação emocional",
    "format": "Baralho",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Oferecer palavras e imagens opcionais para conversar sobre emoções, sem supor o que a criança sente.",
    "situations": "Quando uma conversa visual ou narrativa parecer adequada e a criança quiser participar.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [
      "DigitalDeck"
    ],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-10",
    "name": "Termômetro visual",
    "front": "Raiva e regulação emocional",
    "format": "Ferramenta visual",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Apoio visual opcional para a criança indicar como percebe o momento e, se quiser, selecionar uma forma de apoio. Não é escala clínica, medida de risco ou instrumento psicológico.",
    "situations": "Pode ser considerado quando a criança conhece a ferramenta e deseja usar uma representação visual para comunicar. Não introduzir como exigência em um momento intenso.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [
      "VisualSelector"
    ],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-11",
    "name": "Mapa do corpo",
    "front": "Raiva e regulação emocional",
    "format": "Atividade",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Oferecer uma superfície opcional para a criança apontar, desenhar ou nomear sensações corporais percebidas.",
    "situations": "Quando a criança demonstrar interesse em falar do corpo ou preferir responder visualmente.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [
      "FillableDocument"
    ],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-12",
    "name": "Sequência visual",
    "front": "Raiva e regulação emocional",
    "format": "Ferramenta visual",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Ajudar a tornar uma sequência de acontecimentos compreensível e revisável por meio de imagens ou palavras.",
    "situations": "Quando a criança preferir organizar uma situação em partes visuais.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-13",
    "name": "Roda de possibilidades",
    "front": "Raiva e regulação emocional",
    "format": "Ferramenta visual",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Tornar visíveis seis possibilidades de ação para que a criança possa escolher uma opção realmente disponível, propor outra ou passar.",
    "situations": "Quando houver mais de uma alternativa viável e a criança se beneficiar de vê-las organizadas em uma única imagem.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-14",
    "name": "História ilustrada",
    "front": "Raiva e regulação emocional",
    "format": "Atividade",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Apoiar a construção de uma narrativa sobre mudanças, comunicação e possibilidades de apoio, usando cenas selecionáveis e espaço livre.",
    "situations": "Quando uma história fictícia puder abrir conversa sem exigir que a criança relate experiências pessoais.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-15",
    "name": "Cartões de comunicação",
    "front": "Raiva e regulação emocional",
    "format": "Baralho",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Oferecer cartões para comunicar preferências e necessidades de interação por fala, gesto ou apontamento.",
    "situations": "Quando apoios visuais de comunicação forem escolhidos profissionalmente e adequados à criança.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-16",
    "name": "Diário visual",
    "front": "Raiva e regulação emocional",
    "format": "Atividade",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Oferecer duas formas opcionais de registro: uma página visual estruturada e outra inteiramente livre.",
    "situations": "Quando a criança quiser registrar algo vivido, imaginado ou inventado, sem obrigação de manter um diário contínuo.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-17",
    "name": "Cartas de alternativas",
    "front": "Oposição e flexibilidade",
    "format": "Baralho",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Tornar visíveis diferentes próximos passos diante de uma atividade, sem impor uma resposta preferida.",
    "situations": "Quando a criança e a profissional buscarem opções concretas para continuar, mudar ou pausar uma atividade.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [
      "DigitalDeck"
    ],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-18",
    "name": "Jogo das duas opções",
    "front": "Oposição e flexibilidade",
    "format": "Jogo",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Jogar com decisões simples entre duas possibilidades reais, aceitando uma terceira ideia, observar ou passar.",
    "situations": "Quando uma atividade lúdica de escolha compartilhada parecer adequada e as opções forem verdadeiras e acessíveis.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-19",
    "name": "Trilha de caminhos",
    "front": "Oposição e flexibilidade",
    "format": "Jogo",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Experimentar rotas alternativas em um tabuleiro com bifurcações reais, retornos e pontos de encontro, sem percurso único obrigatório.",
    "situations": "Quando uma situação permitir explorar mais de uma rota possível e conversar sobre o que cada caminho exige na prática.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-20",
    "name": "História com mudança",
    "front": "Oposição e flexibilidade",
    "format": "Atividade",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Explorar uma mudança de plano em uma história fictícia e criar diferentes continuações sem exigir adaptação a uma situação pessoal.",
    "situations": "Quando a narrativa puder apoiar conversa sobre mudança, preferência e alternativas possíveis.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-21",
    "name": "Cartões de combinado",
    "front": "Oposição e flexibilidade",
    "format": "Baralho",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Apoiar conversas para tornar combinados claros, possíveis e revisáveis entre profissional e criança.",
    "situations": "Quando houver uma atividade compartilhada e for útil combinar materiais, espaço, participação ou encerramento.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-22",
    "name": "Regra que muda",
    "front": "Oposição e flexibilidade",
    "format": "Jogo",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Brincar de classificar formas e experimentar, com aviso, uma mudança de regra combinada.",
    "situations": "Quando a criança demonstrar interesse por organizar figuras e mudanças graduais de regra forem adequadas.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-23",
    "name": "Mapa de escolhas",
    "front": "Oposição e flexibilidade",
    "format": "Ferramenta visual",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Organizar opções disponíveis e explorar consequências práticas e imediatas de cada escolha, sem classificar respostas como boas ou ruins.",
    "situations": "Quando duas ou três opções reais puderem ser consideradas com calma antes de uma decisão.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-24",
    "name": "Roteiro de negociação",
    "front": "Oposição e flexibilidade",
    "format": "Atividade",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Oferecer um roteiro flexível para que as pessoas envolvidas expressem interesses e explorem alternativas viáveis, sem exigir acordo.",
    "situations": "Quando houver um impasse em uma atividade compartilhada e a conversa puder ocorrer com segurança e disponibilidade.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-25",
    "name": "Cartões de pausa e escolha",
    "front": "Impulsividade e autorregulação",
    "format": "Baralho",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Apresentar ideias opcionais para interromper uma ação, observar o momento e considerar um próximo passo, sem sequência obrigatória.",
    "situations": "Quando a criança sinalizar que quer um apoio visual para pausar ou reconsiderar uma ação.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-26",
    "name": "Jogo da vez",
    "front": "Impulsividade e autorregulação",
    "format": "Jogo",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Criar uma brincadeira cooperativa com turnos visíveis, convite para esperar, passar, pedir ajuda ou escolher o próximo participante.",
    "situations": "Quando a criança aceitar uma atividade compartilhada com turnos e puder alterar a duração.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-27",
    "name": "Semáforo das ações",
    "front": "Impulsividade e autorregulação",
    "format": "Ferramenta visual",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Deixar visíveis três possibilidades de resposta diante de uma ação: pausar, escolher uma opção ou seguir/encerrar.",
    "situations": "Quando a criança e a profissional queiram usar um lembrete visual antes ou durante uma atividade de baixa demanda.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [
      "VisualSelector"
    ],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-28",
    "name": "Sequência de tarefa",
    "front": "Impulsividade e autorregulação",
    "format": "Ferramenta visual",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Tornar visíveis partes de uma tarefa que podem ser reorganizadas, repetidas, puladas ou deixadas em aberto.",
    "situations": "Quando uma tarefa tiver etapas que possam ser escolhidas e a visualização apoiar a participação.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-29",
    "name": "Desafio de observação",
    "front": "Impulsividade e autorregulação",
    "format": "Jogo",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Propor missões curtas e opcionais de observação do ambiente, em formato de jogo sem pontuação ou rapidez.",
    "situations": "Quando observar o ambiente for confortável, seguro e adequado ao interesse da criança.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-30",
    "name": "Cartão de espera",
    "front": "Impulsividade e autorregulação",
    "format": "Ferramenta visual",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Comunicar uma espera sem presumir sua duração e mostrar atividades disponíveis, incluindo ficar sem atividade ou passar.",
    "situations": "Quando houver uma espera real e a criança precisar de informação clara sobre o que se sabe e o que ainda não se sabe.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-31",
    "name": "Trilha de passos",
    "front": "Impulsividade e autorregulação",
    "format": "Jogo",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Transformar etapas de uma tarefa em um jogo de percurso opcional, no qual o marcador avança por convite e pode mudar de direção ou parar.",
    "situations": "Quando a criança demonstrar interesse em uma representação lúdica dos passos e não houver pressão por produtividade.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-32",
    "name": "Plano começo-meio-fim",
    "front": "Impulsividade e autorregulação",
    "format": "Atividade",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Apoiar a criança a visualizar possíveis etapas de uma atividade escolhida, com espaço para rever o plano.",
    "situations": "Quando um plano visual breve parecer útil para uma atividade aceita pela criança.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [
      "FillableDocument"
    ],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-33",
    "name": "Cartas de preferências",
    "front": "Engajamento e vínculo terapêutico",
    "format": "Baralho",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Apoiar conversas leves sobre interesses e preferências atuais, sem funcionar como inventário ou avaliação.",
    "situations": "Quando uma atividade de escolha ou conversa sobre interesses puder apoiar o encontro e a criança desejar participar.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [
      "DigitalDeck"
    ],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-34",
    "name": "Escolha da atividade",
    "front": "Engajamento e vínculo terapêutico",
    "format": "Ferramenta visual",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Tornar visíveis opções reais de atividade disponíveis naquele encontro e permitir que a criança indique uma, sugira outra ou passe.",
    "situations": "Quando houver mais de uma opção viável e a profissional puder acolher a escolha ou explicar limites reais.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [
      "VisualSelector"
    ],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-35",
    "name": "Perguntas para se conhecer",
    "front": "Engajamento e vínculo terapêutico",
    "format": "Baralho",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Disponibilizar convites de conversa para conhecer preferências, interesses e formas de comunicação sem transformar a conversa em entrevista obrigatória.",
    "situations": "No início de um vínculo ou quando a criança quiser escolher um tema de conversa.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-36",
    "name": "Desenho por turnos",
    "front": "Engajamento e vínculo terapêutico",
    "format": "Jogo",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Criar um desenho compartilhado em que cada participante escolhe acrescentar, observar, sugerir, passar ou encerrar.",
    "situations": "Quando uma atividade gráfica compartilhada for do interesse da criança e o papel de cada participante puder ser combinado.",
    "accessPlan": "Básico e Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-37",
    "name": "História em parceria",
    "front": "Engajamento e vínculo terapêutico",
    "format": "Atividade",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Construir uma história compartilhada com turnos flexíveis, permitindo contribuir por fala, desenho, gesto ou observação.",
    "situations": "Quando a criança demonstrar interesse em narrativas ou criação conjunta e puder escolher o nível de participação.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-38",
    "name": "Cartões de resposta",
    "front": "Engajamento e vínculo terapêutico",
    "format": "Baralho",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Oferecer formas simples de comunicar uma resposta durante atividades, respeitando fala, comunicação alternativa, dúvida e recusa.",
    "situations": "Quando a criança quiser apoio visual para responder a perguntas ou convites.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-39",
    "name": "Missão compartilhada",
    "front": "Engajamento e vínculo terapêutico",
    "format": "Jogo",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Oferecer uma missão cooperativa de criação compartilhada, sem competição, pontos ou necessidade de concluir todas as etapas.",
    "situations": "Quando a criança e a profissional demonstrarem interesse em criar algo juntas e houver espaço para alternar contribuições.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  },
  {
    "id": "REC-40",
    "name": "Mapa da sessão",
    "front": "Engajamento e vínculo terapêutico",
    "format": "Ferramenta visual",
    "commercialAge": "4–12 anos",
    "adaptationBands": [
      "4–6",
      "7–9",
      "10–12"
    ],
    "objective": "Tornar visíveis algumas partes possíveis da sessão e permitir que a criança antecipe, escolha ou altere a sequência.",
    "situations": "No começo da sessão ou em transições, quando uma representação visual for acessível e útil.",
    "accessPlan": "Exclusivo do Completo",
    "baseMode": "PDFViewer",
    "interactiveCandidates": [],
    "componentStatus": "proposta para sprint digital; não implementado"
  }
];