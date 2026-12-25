import{V as j,D as n,Q as $,E as l}from"./index-DOp05-Dj.js";import{l as g,i as c,o as d,c as h}from"./ethers-zTjbodk5-D1Xmiw1c.js";import{r as k}from"./getFormattedUsdFromLamports-CQLJQZzJ-C446pzMl.js";import{t as y}from"./transaction-CLaic3AD-Be282jrd.js";const L=({weiQuantities:e,tokenPrice:r,tokenSymbol:o})=>{let i=c(e),t=r?d(i,r):void 0,s=h(i,o);return n.jsx(a,{children:t||s})},O=({weiQuantities:e,tokenPrice:r,tokenSymbol:o})=>{let i=c(e),t=r?d(i,r):void 0,s=h(i,o);return n.jsx(a,{children:t?n.jsxs(n.Fragment,{children:[n.jsx(S,{children:"USD"}),t==="<$0.01"?n.jsxs(x,{children:[n.jsx(p,{children:"<"}),"$0.01"]}):t]}):s})},P=({quantities:e,tokenPrice:r,tokenSymbol:o="SOL",tokenDecimals:i=9})=>{let t=e.reduce(((u,f)=>u+f),0n),s=r&&o==="SOL"&&i===9?k(t,r):void 0,m=o==="SOL"&&i===9?y(t):`${j(t,i)} ${o}`;return n.jsx(a,{children:s?n.jsx(n.Fragment,{children:s==="<$0.01"?n.jsxs(x,{children:[n.jsx(p,{children:"<"}),"$0.01"]}):s}):m})};let a=l.span`
  font-size: 14px;
  line-height: 140%;
  display: flex;
  gap: 4px;
  align-items: center;
`,S=l.span`
  font-size: 12px;
  line-height: 12px;
  color: var(--privy-color-foreground-3);
`,p=l.span`
  font-size: 10px;
`,x=l.span`
  display: flex;
  align-items: center;
`;function v(e,r){return`https://explorer.solana.com/account/${e}?chain=${r}`}const Q=e=>n.jsx(w,{href:e.chainType==="ethereum"?g(e.chainId,e.walletAddress):v(e.walletAddress,e.chainId),target:"_blank",children:$(e.walletAddress)});let w=l.a`
  &:hover {
    text-decoration: underline;
  }
`;export{Q as S,P as f,O as h,L as p};
