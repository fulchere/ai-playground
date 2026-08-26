# Next.js + Express
FORGEKIT_API_KEY=your_key_here

## Usage
```js
const res = await fetch("https://useforgekit.dev/api/v1/screenshot", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.FORGEKIT_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ url: "https://example.com" }),
});
```
