const ALLOWED_ORIGIN = "https://litmonhelp-cmyk.github.io";

const TASKS = {
  summary: "Create a clear, structured study summary of this PDF. Use headings and bullet points. Preserve important definitions, formulas, procedures, warnings and examples. Explain maritime terms in plain English and Ukrainian where useful.",
  explain: "Explain the most difficult or important topics in this PDF to a first-year navigation cadet. Start simply, then give a maritime example. Do not invent facts absent from the document.",
  quiz: "Create 10 study questions based strictly on this PDF. Mix multiple-choice and short-answer questions. Put the answer key at the end and explain why each answer is correct.",
  vocabulary: "Extract useful maritime English vocabulary from this PDF. Give the English term, Ukrainian translation, a concise English definition and an example sentence. Focus on navigation and shipboard communication.",
  ask: "Answer the user's question using the PDF as the primary source. If the PDF does not contain the answer, say so clearly instead of guessing."
};

export default {
 async fetch(request, env) {
  const origin = request.headers.get("Origin") || "";
  const cors = {
   "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
   "Access-Control-Allow-Methods": "POST, OPTIONS",
   "Access-Control-Allow-Headers": "Content-Type"
  };
  if (request.method === "OPTIONS") return new Response(null,{headers:cors});
  if (origin !== ALLOWED_ORIGIN) return json({error:"Origin not allowed."},403,cors);
  if (request.method !== "POST") return json({error:"Method not allowed."},405,cors);
  if (!env.OPENAI_API_KEY) return json({error:"Server is missing the OPENAI_API_KEY secret."},500,cors);

  try {
   const form = await request.formData();
   const file = form.get("file");
   const mode = String(form.get("mode") || "summary");
   const question = String(form.get("question") || "").slice(0,4000);
   if (!(file instanceof File) || file.size === 0) return json({error:"Please upload a PDF."},400,cors);
   if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return json({error:"Only PDF files are supported."},400,cors);
   if (file.size > 15 * 1024 * 1024) return json({error:"PDF exceeds the 15 MB limit."},413,cors);
   if (!TASKS[mode]) return json({error:"Unknown analysis mode."},400,cors);

   const bytes = new Uint8Array(await file.arrayBuffer());
   let binary = "";
   for (let i=0;i<bytes.length;i+=0x8000) binary += String.fromCharCode(...bytes.subarray(i,i+0x8000));
   const base64 = btoa(binary);
   const task = TASKS[mode] + (question ? "\n\nUser's question: " + question : "");
   const apiResponse = await fetch("https://api.openai.com/v1/responses", {
    method:"POST",
    headers:{"Authorization":"Bearer "+env.OPENAI_API_KEY,"Content-Type":"application/json"},
    body:JSON.stringify({
     model:"gpt-6.3-astra",
     store:false,
     input:[{role:"user",content:[
      {type:"input_file",filename:file.name,file_data:"data:application/pdf;base64,"+base64,detail:"auto"},
      {type:"input_text",text:task+"\n\nImportant: base your answer on the provided document. If a point is unclear or absent, state that explicitly."}
     ]}]
    })
   });
   const result = await apiResponse.json();
   if (!apiResponse.ok) {
    const message = result?.error?.message || "The AI service returned an error.";
    return json({error:message},apiResponse.status,cors);
   }
   const answer = (result.output || []).flatMap(item=>item.content || []).filter(item=>item.type==="output_text").map(item=>item.text).join("\n\n");
   if (!answer) return json({error:"The AI service returned an empty response."},502,cors);
   return json({answer},200,cors);
  } catch (error) {
   return json({error:error.message || "Unexpected server error."},500,cors);
  }
 }
};

function json(data,status,headers) {
 return new Response(JSON.stringify(data),{status,headers:{...headers,"Content-Type":"application/json; charset=utf-8"}});
}
