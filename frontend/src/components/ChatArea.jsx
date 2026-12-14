import React from 'react'
import Nav from './Nav'
import MessageList from './MessageList'
import ChatInput from './ChatInput'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import getMessages from '../features/getMessages'
import { setArtifacts, setMessages } from '../redux/messageSlice'

function ChatArea() {
    const {selectedConversation}=useSelector(state=>state.conversation)
    const dispatch=useDispatch()
    useEffect(() => {
        const getMsg = async () => {
            if(selectedConversation){
                dispatch(setMessages([]));
                if (!selectedConversation?._id) return;

                if(selectedConversation.title=="New Chat") return

                const data=await getMessages(selectedConversation?._id)
                console.log(data)

                dispatch(setMessages(data))
                const latestArtifactMessage=[...data].reverse().find(msg=>msg.artifacts && msg.artifacts.length>0)

                dispatch(setArtifacts(latestArtifactMessage?.artifacts || []))
            }
        }
        getMsg()
    }, [selectedConversation?._id])
    return (
        <div className='flex-1 flex flex-col min-w-0'>
            <Nav />
            <MessageList />
            <ChatInput />

        </div>
    )
}

export default ChatArea