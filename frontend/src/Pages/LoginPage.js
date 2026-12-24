import React from 'react'
import Footer from '../components/Footer'
import UserLogin from "../components/UserLogin"
import { PageTransition } from '../components/MotionPrimitives'

export default function LoginPage() {
  return (
    <>
     <PageTransition>
       <UserLogin></UserLogin>
     </PageTransition>
     <Footer></Footer>
    </>
  )
}
