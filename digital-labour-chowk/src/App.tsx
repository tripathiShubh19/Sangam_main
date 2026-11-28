import { useState } from 'react'
import {
  INITIAL_DEALS,
  INITIAL_HIRERS,
  INITIAL_JOBS,
  INITIAL_SELLER_LISTINGS,
  INITIAL_WORKERS,
} from './data/mockData'
import type {
  BuyerSellerDeal,
  DealStatus,
  Hirer,
  JobPost,
  LabourSubView,
  Language,
  SellerMaterialListing,
  SkillId,
  VerticalMode,
  Worker,
} from './types'
import { Header } from './components/Header'
import { HomeView } from './components/HomeView'
import { HirerView } from './components/HirerView'
import { WorkerView } from './components/WorkerView'
import { MaterialStoreView } from './components/MaterialStoreView'
import { AdminCrmView } from './components/AdminCrmView'
import { Footer } from './components/Footer'

export function App() {
  const [vertical, setVertical] = useState<VerticalMode>('labour')
  const [labourView, setLabourView] = useState<LabourSubView>('home')
  const [lang, setLang] = useState<Language>('hi')
  const [selectedSkill, setSelectedSkill] = useState<SkillId | 'all'>('all')

  // Labour State
  const [workers, setWorkers] = useState<Worker[]>(INITIAL_WORKERS)
  const [jobs, setJobs] = useState<JobPost[]>(INITIAL_JOBS)
  const [hirers] = useState<Hirer[]>(INITIAL_HIRERS)

  // Open P2P Material Marketplace State
  const [listings, setListings] = useState<SellerMaterialListing[]>(INITIAL_SELLER_LISTINGS)
  const [deals, setDeals] = useState<BuyerSellerDeal[]>(INITIAL_DEALS)

  const currentWorker = workers[0]

  const handleSelectSkillFromHome = (skill: SkillId) => {
    setSelectedSkill(skill)
    setLabourView('hirer')
  }

  const handleToggleWorkerAvailability = (workerId: string, nextVal: boolean) => {
    setWorkers((prev) =>
      prev.map((w) => (w.id === workerId ? { ...w, availableToday: nextVal } : w)),
    )
  }

  const handleUpdateWorker = (workerId: string, updates: Partial<Worker>) => {
    setWorkers((prev) => prev.map((w) => (w.id === workerId ? { ...w, ...updates } : w)))
  }

  const handlePostJob = (
    newJob: Omit<JobPost, 'id' | 'postedAgoHi' | 'postedAgoEn' | 'status'>,
  ) => {
    const job: JobPost = {
      ...newJob,
      id: `j_${Date.now()}`,
      postedAgoHi: 'अभी',
      postedAgoEn: 'Just now',
      status: 'open',
    }
    setJobs((prev) => [job, ...prev])
  }

  const handleToggleJobStatus = (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId ? { ...j, status: j.status === 'open' ? 'filled' : 'open' } : j,
      ),
    )
  }

  // P2P Material Handlers
  const handleAddListing = (newListing: Omit<SellerMaterialListing, 'id'>) => {
    setListings((prev) => [{ ...newListing, id: `l_${Date.now()}` }, ...prev])
  }

  const handleUpdateListing = (id: string, updates: Partial<SellerMaterialListing>) => {
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l)))
  }

  const handleDeleteListing = (id: string) => {
    setListings((prev) => prev.filter((l) => l.id !== id))
  }

  const handleCreateDeal = (
    dealInput: Omit<BuyerSellerDeal, 'id' | 'status' | 'createdAt'>,
  ): BuyerSellerDeal => {
    const newDeal: BuyerSellerDeal = {
      ...dealInput,
      id: `DEAL-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'Inquiry Sent',
      createdAt: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }
    setDeals((prev) => [newDeal, ...prev])
    return newDeal
  }

  const handleUpdateDealStatus = (dealId: string, status: DealStatus) => {
    setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, status } : d)))
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#111827]">
      <Header
        vertical={vertical}
        setVertical={setVertical}
        labourView={labourView}
        setLabourView={setLabourView}
        lang={lang}
        setLang={setLang}
      />

      <main className="flex-1">
        {vertical === 'labour' && (
          <>
            {labourView === 'home' && (
              <HomeView
                lang={lang}
                onNavigate={(v) => {
                  if (v === 'admin') {
                    setVertical('admin')
                  } else if (v === 'home' || v === 'hirer' || v === 'worker') {
                    setLabourView(v)
                  }
                }}
                onSelectSkill={handleSelectSkillFromHome}
              />
            )}

            {labourView === 'hirer' && (
              <HirerView
                lang={lang}
                workers={workers}
                selectedSkill={selectedSkill}
                setSelectedSkill={setSelectedSkill}
                onPostJob={handlePostJob}
              />
            )}

            {labourView === 'worker' && (
              <WorkerView
                lang={lang}
                currentWorker={currentWorker}
                jobs={jobs}
                onToggleAvailability={handleToggleWorkerAvailability}
                onSaveWorkerProfile={(updates) => handleUpdateWorker(currentWorker.id, updates)}
              />
            )}
          </>
        )}

        {vertical === 'material' && (
          <MaterialStoreView
            lang={lang}
            listings={listings}
            onAddListing={handleAddListing}
            onUpdateListing={handleUpdateListing}
            onCreateDeal={handleCreateDeal}
          />
        )}

        {vertical === 'admin' && (
          <AdminCrmView
            lang={lang}
            workers={workers}
            hirers={hirers}
            jobs={jobs}
            listings={listings}
            deals={deals}
            onUpdateWorker={handleUpdateWorker}
            onToggleJobStatus={handleToggleJobStatus}
            onUpdateListing={handleUpdateListing}
            onDeleteListing={handleDeleteListing}
            onAddListing={handleAddListing}
            onUpdateDealStatus={handleUpdateDealStatus}
          />
        )}
      </main>

      <Footer lang={lang} setVertical={setVertical} setLabourView={setLabourView} />
    </div>
  )
}

export default App
