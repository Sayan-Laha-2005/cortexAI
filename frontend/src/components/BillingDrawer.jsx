import React from 'react'
import { createPortal } from 'react-dom'
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "motion/react";
import { Crown, X } from 'lucide-react';
import { createOrder } from '../features/createOrder';
import { verifyPayment } from '../features/verifyPayment';
import getCurrentUser from '../features/getCurrentUser';
import { setUserData } from '../redux/userSlice';




function BillingDrawer({ open, onClose }) {
    const { userData } = useSelector(state => state.user)
    const dispatch = useDispatch()
    const plan = String(userData?.plan || "free").toLowerCase()
    const planBundleCredits = { free: 100, starter: 500, pro: 1000 }[plan] ?? 100
    const planMinimumTotal = plan === "free"
        ? 100
        : 100 + Math.max(1, Math.ceil(Math.max(0, (userData?.credits ?? 0) - 100) / planBundleCredits)) * planBundleCredits
    const totalCredits = Math.max(userData?.totalCredits ?? 0, planMinimumTotal)

    const handleUpgrade = async (plan) => {
        try {
            const data = await createOrder(plan)

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: data?.order?.amount,
                currency: data?.order?.currency,
                name: "Cortex AI",
                description: `${data?.plan?.name} Plan`,
                order_id: data?.order?.id,
                handler: async (response) => {
                    try {
                        const verifyData = await verifyPayment(response);
                        console.log(verifyData);
                        if (verifyData?.message === "Payment verified") {
                            const addedCredits = data?.plan?.credits ?? 0
                            const purchasedPlan = data?.plan?.id || plan
                            const nextTotal = totalCredits + addedCredits
                            const currentUser = await getCurrentUser()
                            dispatch(setUserData({
                                ...(currentUser || userData),
                                plan: purchasedPlan,
                                credits: currentUser?.credits ?? ((userData?.credits ?? 0) + addedCredits),
                                totalCredits: Math.max(currentUser?.totalCredits ?? 0, nextTotal)
                            }))
                        }
                    } catch (error) {
                        console.error(error);
                    }
                },
                theme: {
                    color: "#4f46e5",
                },

            }

            const razorpay = new window.Razorpay(options);
            razorpay.open();


        } catch (error) {
            console.error(error);
        }
    }


    return createPortal((
        <AnimatePresence>

            {open && <>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black"
                />

                <motion.div
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ duration: 0.25 }}
                    className="fixed right-0 top-0 z-50 h-screen w-[380px] bg-[#0f1117] border-l border-white/10 shadow-2xl flex flex-col"
                >

                    <div className='flex items-center justify-between p-5 border-b border-white/10'>

                        <div>
                            <h2 className="text-white text-lg font-semibold">Billing</h2>
                            <p className="text-slate-400 text-sm">Plans & Credits</p>
                        </div>

                        <button
                            onClick={onClose}
                            className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center cursor-pointer"
                        >
                            <X size={18} className="text-slate-300" />
                        </button>

                    </div>

                    <div className='p-5'>
                        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-slate-400 text-sm">Current Plan</p>
                                    <h3 className="text-white text-xl font-bold capitalize">
                                        {userData?.plan || "free"}
                                    </h3>
                                </div>
                                <Crown className="text-yellow-400" size={24} />
                            </div>


                            <div className='mt-5'>
                                <div className="flex justify-between text-xs text-slate-400 mb-2">
                                    <span>Credits</span>
                                    <span>
                                        {userData?.credits ?? 0} / {totalCredits}
                                    </span>
                                </div>

                                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                    <div
                                        className="h-full bg-indigo-500 transition-all duration-500"
                                        style={{
                                            width:
                                                `${(
                                                (userData?.credits ?? 0) /
                                                totalCredits) * 100
                                                }%`,
                                        }}
                                    />

                                </div>

                            </div>



                        </div>

                    </div>

                    <div className="px-5 flex-1 overflow-auto space-y-4">
                        <div className='rounded-xl border border-white/10 p-4'>
                            <h3 className="text-white font-semibold">Starter</h3>
                            <p className="text-indigo-400 text-2xl font-bold mt-2">₹199</p>
                            <p className="text-slate-400 text-sm mt-1">500 Credits</p>
                            <button
                                onClick={() => handleUpgrade("starter")}
                                className="mt-4 w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2 text-white cursor-pointer"
                            >
                                Upgrade
                            </button>
                        </div>

                        <div className='rounded-xl border border-white/10 p-4'>
                            <h3 className="text-white font-semibold">Pro</h3>
                            <p className="text-indigo-400 text-2xl font-bold mt-2">₹499</p>
                            <p className="text-slate-400 text-sm mt-1">2000 Credits</p>
                            <button
                                onClick={() => handleUpgrade("pro")}
                                className="mt-4 w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2 text-white cursor-pointer"
                            >
                                Upgrade
                            </button>
                        </div>

                    </div>

                        






                </motion.div>


            </>

            }

        </AnimatePresence>
    ), document.body)
}

export default BillingDrawer
