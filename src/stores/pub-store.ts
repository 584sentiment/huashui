import { create } from 'zustand'

export interface IPubDoc {
  publishId: string
  docId: string
  title: string
}

export interface IPubDocsState {
  pubDocs: IPubDoc[]
  setPubDocs: (docs: IPubDoc[]) => void
  addPubDoc: (doc: IPubDoc) => void
  removePubDoc: (publishId: string) => void
  updatePubDoc: (doc: IPubDoc) => void
}

export const usePubDocsStore = create<IPubDocsState>((set) => ({
  pubDocs: [],
  setPubDocs: (docs) => set({ pubDocs: docs }),
  addPubDoc: (doc) => set((state) => ({ pubDocs: [...state.pubDocs, doc] })),
  removePubDoc: (publishId) => set((state) => ({ pubDocs: state.pubDocs.filter((i) => i.publishId !== publishId) })),
  updatePubDoc: (doc) =>
    set((state) => ({
      pubDocs: state.pubDocs.map((i) => (i.publishId === doc.publishId ? { ...i, ...doc } : i)),
    })),
}))
