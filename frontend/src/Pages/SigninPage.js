import React from 'react'
import Footer from '../components/Footer'
import UserSigin from '../components/UserSigin'
import { PageTransition } from '../components/MotionPrimitives'

export default function SigninPage() {
  return (
    <div>
      <PageTransition>
        <UserSigin></UserSigin>
      </PageTransition>
     <Footer></Footer>
    </div>
  )
}
