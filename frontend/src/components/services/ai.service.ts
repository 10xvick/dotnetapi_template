export interface ChatMessage {
    role: "user" | "assistant" | "system";
    content: string;
}

export const requestAIStream = async(
    message:ChatMessage[],
    onChunk:(chunk:string)=>void,
    onComplete:(response:string)=>void
)=>{
    const res = 
}