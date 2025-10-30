import React from 'react'
import { DashboardDetailed } from './dashboard/components'

type Props = {}

const Forecast = (props: Props) => {
  return (
    <div className='p-4 md:p-6'>
    <DashboardDetailed />
    </div>
  )
}

export default Forecast