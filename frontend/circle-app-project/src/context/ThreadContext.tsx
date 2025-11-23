// import type { ThreadType } from "@/types/Thread";
// import { createContext } from "react";

// export type ThreadContextType = {
//     // token: string | null
//     getThreadLimit: (limit: number) => void
//     createThread: (content:string, image: File|null ) => Promise<void>
//     loading: boolean
//     error: string
//     threads: ThreadType[]
// }

// export const ThreadContext = createContext<ThreadContextType | null>(null)

import type { ThreadType } from "@/types/Thread";
import { createContext } from "react";

export type ThreadContextType = {
    getThreadLimit: (limit: number) => void
    getThreadById: (idThread: number) => void
    createThread: (content: string, image: File | null) => Promise<void>
    likeThread: (thread_id: number) => void
    isOpenForm:() => void
    openForm: boolean
    loading: boolean
    error: string
    threads: ThreadType[]
    thread: ThreadType |null
}

export const ThreadContext = createContext<ThreadContextType | null>(null)