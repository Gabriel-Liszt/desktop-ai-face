[English](README.md) | **Português**

<img src="fotos/capa.png" alt="Desktop AI Face: um rosto 3D cor de coral tecido com fios horizontais">

# Desktop AI Face

Um assistente de voz para Windows com um rosto 3D que flutua na tela. Você fala, ele responde em voz alta e age no computador.

**Ele roda com o Claude**, por meio do [Claude Code](https://code.claude.com). É também por isso que você o acorda dizendo "Claude".

<p align="center">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-4d2166" alt="Windows 10 | 11">
  <a href="LicençaENSE"><img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-f2663f" alt="Licença: MIT"></a>
</p>

Projeto independente, que não foi feito, patrocinado nem aprovado pela Anthropic. "Claude" é marca da Anthropic, citada aqui só para dizer com o que o projeto roda. Usa o Claude Code instalado e a conta de cada pessoa.

## O rosto foi ideia do Claude

O rosto **Original** nasceu de um único prompt, totalmente aberto. Quem criou o projeto não deu estilo, referência nem cor:

> *"eu quero que você crie um rosto pra você, para que a gente converse por voz enquanto trabalhamos juntos, eu não vou dar pitacos nem nada, quero que você crie um rosto do jeito que você quiser"*

O pedido seguinte definiu só o formato: em 3D, flutuando na tela e fiel a como o Claude se enxerga. Os fios, os olhos, as cores e as expressões foram escolha do Claude, e somente dele.

<img src="fotos/original.png" alt="O rosto Original com três expressões diferentes, a última com os fios soltos enquanto pensa">

Foi assim que o Claude o descreveu ao entregar:

> *"Uma cabeça tecida de linhas de escrita, muitas vozes que viram um rosto enquanto falo com você. No lugar da íris, uma luz que segue o seu cursor. Quando ouço, sua voz ondula pelos fios. Quando penso, eles se soltam."*

Uma tentativa anterior tinha olho e nariz de gente. O Claude descartou: *"aquilo não era eu."*

## Oito rostos

Os outros sete vieram depois, de pedidos por visuais mais amigáveis e mais futuristas. Todos mantêm a mesma ideia: tudo é feito de linhas. São 17 paletas de cor prontas, mais uma que você mesmo escolhe.

<img src="fotos/rostos.png" alt="Os oito rostos: Original, Visor, Holograma, Neural, Núcleo, Varredura, Amigável e Orbe">

## O que faz

- **Conversa por voz:** acorda pelo nome, ouve, responde e aceita correções durante uma tarefa.
- **Age no computador:** abre programas, edita arquivos, roda comandos, clica e digita.
- **Parece vivo:** oito rostos feitos de linhas, com respiração, atenção, ânimo, sono e reação ao mouse.
- **Vê você, se você quiser:** percebe expressões e aceita gestos pela câmera, que vem desligada.
- **Painel:** histórico, tarefa atual, aparência e avisos.

<table>
<tr>
<td width="50%"><img src="fotos/painel-conversa.png" alt="Painel com o histórico da conversa e o rosto encaixado no canto"></td>
<td width="50%"><img src="fotos/painel-aparencia.png" alt="Painel com as opções de rosto e a tarefa atual, passo a passo"></td>
</tr>
<tr>
<td align="center">Histórico da conversa</td>
<td align="center">Aparência e tarefa atual</td>
</tr>
</table>

<sub>A conversa destas fotos é um exemplo inventado.</sub>

## Instalar a partir do código

Precisa de Windows 10 ou 11, [Node.js](https://nodejs.org) 22 ou mais novo e [Claude Code](https://code.claude.com) instalado e com login feito.

```powershell
npm install
npm run modelos
npm start
```

`npm run modelos` baixa cerca de 570 MB. Para gerar o instalador, que sai na pasta `saida`:

```powershell
npm run instalador
```

## Dá para usar outras IAs?

Ainda não. Hoje quem pensa e age é o Claude Code, então é preciso ter uma conta do Claude.

É possível adicionar outras, porque as peças são separadas:

- **Não depende do Claude:** o rosto, o reconhecimento de fala, a voz e a câmera rodam no seu computador.
- **Dá para reaproveitar:** o controle de mouse, teclado e tela, em `maos.js`, é um servidor MCP, um padrão aberto que outras ferramentas de IA aceitam.
- **Precisa ser escrito:** um substituto para a conexão com o Claude Code em `main.js`, incluindo permissões, histórico da conversa e o ajudante que escuta durante uma tarefa. A palavra que o acorda também teria de mudar.

Contribuições são bem-vindas.

## Gestos da câmera

Esta parte é experimental: até agora só foi testada com sinais simulados.

| Gesto | O que faz |
|---|---|
| Acenar ou apontar para cima | começa a ouvir |
| Palma parada | para o que ele está fazendo ou falando |
| Joinha | autoriza um pedido comum |
| Polegar para baixo | recusa um pedido |
| Punho fechado | encerra a conversa |
| V com os dedos | abre ou esconde o painel |
| Mão de "te amo" | pirueta |

Pedidos de confirmação marcados como sérios só valem com um clique, nunca por voz ou gesto.

## Segurança e privacidade

- **Modo livre vem ligado:** ele age sem pedir permissão a cada passo, no modo automático do Claude Code. Para aprovar cada ação, clique com o botão direito no rosto e desmarque **Modo livre**.
- **Áudio:** é transcrito no computador. Sem o nome "Claude", é descartado. O texto dos pedidos vai para o Claude.
- **Câmera:** a imagem é analisada no computador e nunca é gravada nem enviada. Se **Contar ao Claude como pareço estar** estiver ligado, vai só uma frase, como "parece cansado". A leitura de expressões erra.
- **Tela:** quando ele usa o mouse ou olha a tela, fotos da tela inteira vão para o Claude.
- **Botões e textos de outros programas:** só a posição e o tipo são usados, no próprio computador.
- **Histórico:** fica em `%APPDATA%\Desktop AI Face\conversa`.

## Como o código se divide

| Arquivo | Papel |
|---|---|
| `main.js` | janelas, permissões, conversa com o Claude Code |
| `rosto.js`, `cores.js` | rostos 3D e paletas |
| `vida.js` | respiração, atenção, ânimo e sono |
| `app.js` | voz, escuta e gestos |
| `voz.js`, `chamado.js`, `nome.js` | reconhecimento de fala, voz e o nome "Claude" |
| `visao.js`, `percepcao.js` | câmera, expressões e gestos |
| `maos.js`, `mouse.ps1`, `olhar.ps1` | mouse, teclado, tela e botões |
| `avisos.js` | avisos de fim de tarefa e lembretes |
| `painel.html`, `painel.js` | painel |

Teste da leitura de expressões e gestos: `npm test`.

## Componentes de terceiros

Electron, three.js, [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx), Silero VAD, NVIDIA Parakeet TDT 0.6B v3 (CC BY 4.0), voz Piper "faber" pt-BR (dados em CC0) e MediaPipe Tasks Vision (Apache 2.0). Cada um segue a própria licença.

## Licença

O código está sob a [licença MIT](LICENSE). Componentes e modelos de terceiros mantêm as próprias licenças.
