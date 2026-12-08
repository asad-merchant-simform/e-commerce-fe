import { useSelector } from "react-redux"
import { store } from "../store/store"
import { redirect } from "react-router-dom"

export const authLoader = () => {
    const isAuthenticated = store.getState().auth.isAuthenticated
    if(!isAuthenticated) throw redirect('/login')
    return null 
}