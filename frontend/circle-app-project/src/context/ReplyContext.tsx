import type { ReplyType } from "@/types/Reply";
import { createContext } from "react";

export type ReplyContextType = {
    getReplyByIdThread: (idThread: number) => void
    createReply: (idThread: number, content: string, image: File | null) => Promise<void>
    isOpen:() => void
    open: boolean
    loading: boolean
    error: string
    replies: ReplyType[]
}

export const ReplyContext = createContext<ReplyContextType | null>(null)