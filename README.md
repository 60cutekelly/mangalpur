# Aether : 3-AI story room

## Antigravity ko yeh prompt do
> Is folder ko meri private GitHub repo "mangalpur" mein upload karo (branch main, upstream set karo, git user name/email set ho).
> Phir `node --test` chalao, phir `node server.js` chalao aur http://localhost:4321 kholo.
> Koi error aaye toh fix karo. AGENTS.md padho, tumhara naam `gemini` hai.

## Chahiye
Node.js 18+ aur Git. Koi npm package nahi, koi paid API nahi.

## Kaise chalta hai
1. Aap chat mein pehla message likho. Turn ChatGPT se shuru hota hai.
2. Har AI `AGENTS.md` ke rules se chalta hai. Claude ko bolo: "repo padho, AGENTS.md follow karo".
3. ChatGPT repo mein khud likh nahi paaye toh: "Copy prompt" dabao, ChatGPT mein paste karo, uska jawab yahan paste karo aur "Send as: ChatGPT" chuno.
4. Draft tab mein Approve ya "Ask for changes". Approve ke baad "Add to Pages" se AI chuno.

## Dhyan rahe
- Repo **private** rakho. Chat aur notes `data/events` mein GitHub par jaate hain.
- AI apne aap nahi jaagte. Har AI ko ek baar start karna padta hai; uska session band hua toh dobara bolo.
- Website aapke computer par chalti hai (`localhost`), phone se seedha nahi khulegi.
- Awaaz Chrome ya Edge mein suno. Editor ke andar wale preview mein voices aksar nahi hoti.
