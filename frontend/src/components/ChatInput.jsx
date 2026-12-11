import { Code2, FileText, Globe, ImageIcon, MessageSquare, Mic, Paperclip, Presentation, Send, Zap } from 'lucide-react'
import React from 'react'
import { useState } from 'react'
import sendMessage from '../features/sendMessage'
import { useDispatch, useSelector } from 'react-redux'
import { addMessage, setMessages } from '../redux/messageSlice'
import { createConversation } from '../features/createConversation'
import { addConversation, setConvTitle, setSelectedConversation } from '../redux/conversationSlice'
import { updateConversation } from '../features/updateConversation'

function ChatInput() {
    const [value, setValue] = useState("")

    const [selectedAgent, setSelectedAgent] = useState("Auto")

    const dispatch = useDispatch()
    const { selectedConversation } = useSelector((state) => state.conversation)

    const { messages } = useSelector(state => state.message)

    const handleSendMessage = async () => {
        let conversation = selectedConversation
        if (!conversation) {
            const conv = await createConversation()
            dispatch(setSelectedConversation(conv))
            dispatch(addConversation(conv))
            conversation = conv
        }

        if (conversation.title == "New Chat") {
            const conv = await updateConversation({ id: conversation?._id, title: value.trim() })

            dispatch(setConvTitle({ conversationId: conversation?._id, title: value.trim() }))
        }

        const payload = {
            prompt: value.trim(),
            conversationId: conversation?._id,
            agent:selectedAgent.toLowerCase()
        }
        setValue("")
        dispatch(addMessage({ role: "user", content: value.trim() }))

        const data = await sendMessage(payload)

        dispatch(addMessage({ role: "assistant", content: data?.answer ,images:data?.images}))

        console.log(data)
    }

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };


    const agents = [
        { id: "auto", icon: Zap, label: "Auto" },
        { id: "chat", icon: MessageSquare, label: "Chat" },
        { id: "coding", icon: Code2, label: "Coding" },
        { id: "pdf", icon: FileText, label: "PDF" },
        { id: "ppt", icon: Presentation, label: "PPT" },
        { id: "image", icon: ImageIcon, label: "Image" },
        { id: "search", icon: Globe, label: "Search" }
    ]


    return (
        <div className='w-full overflow-hidden px-3 md:px-5 py-4 border-t border-white/[0.06] bg-[#0d0f14]'>
            <div className='flex flex-col gap-2 bg-white/[0.03] border border-white/[0.07] rounded-2xl px-4 pt-3.5 pb-3'>

                <div className='flex w-[80%] gap-2 pr-2 flex-wrap'>
                    {agents.map((agent) => {

                        const isActive = selectedAgent === agent.label
                        const Icon = agent.icon

                        return (
                            <div
                                onClick={() => setSelectedAgent(agent.label)}

                                className={`flex shrink-0 cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer ${isActive
                                    ? "bg-linear-to-r from-indigo-500 to-violet-700 text-white border-transparent shadow-[0_1px_8px_rgba(99,102,241,0.3)]"
                                    : "bg-white/[0.04] text-slate-400 border-white/[0.07] hover:bg-white/[0.08]"
                                    }`}
                            >

                                <Icon size={14}
                                className={isActive ? "text-white" : "text-slate-500"}
                                />

                                {agent.label}

                            </div>
                        )

                    })}
                </div>

                <textarea
                    placeholder='Ask Anything...'
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    value={value}
                    className="w-full bg-transparent outline-none resize-none text-[14px] text-slate-200 placeholder:text-slate-600 leading-relaxed [scrollbar-width:none] [&::-webkit-scrollbar]:hidden disabled:opacity-50"
                    rows={3}
                />
                <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-1'>
                        <button
                            className='flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer'
                        >
                            <Paperclip size={16} />
                        </button>
                        <button
                            className='flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer'
                        >
                            <Mic size={16} />
                        </button>
                    </div>

                    <button
                        disabled={!value.trim()}
                        onClick={handleSendMessage}
                        className={`flex items-center justify-center w-8 h-8 rounded-lg border-none transition-all duration-150 ${value.trim()
                            ? "bg-linear-to-br from-indigo-500 to-violet-700 hover:opacity-90 text-white cursor-pointer"
                            : "bg-white/[0.05] text-slate-600 cursor-not-allowed"
                            }`}>
                        <Send size={15} />
                    </button>

                </div>

            </div>
        </div>
    )
}

export default ChatInput