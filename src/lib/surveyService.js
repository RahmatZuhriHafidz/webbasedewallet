// src/lib/surveyService.js
import { supabase } from './supabase'

const TABLE = 'survey_responses'

/**
 * Cek apakah email sudah pernah submit.
 * @returns {Object|null} - row yang ada, atau null jika belum ada
 */
export async function checkEmailExists(email) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('id, nama, created_at')
    .eq('email', email.toLowerCase().trim())
    .maybeSingle()

  if (error) throw error
  return data // null jika tidak ada
}

/**
 * Simpan response survey ke Supabase.
 * Jika email sudah ada → UPDATE. Jika belum → INSERT.
 * 
 * @param {Object} identity - { nama, email, jenisKelamin, usia, pekerjaan }
 * @param {string[]} selectedWallets
 * @param {Object} scores - { walletId: { criteriaId: { q1: val, ... } } }
 */
export async function saveResponse(identity, selectedWallets, scores) {
  const payload = {
    email: identity.email.toLowerCase().trim(),
    nama: identity.nama || null,
    jenis_kelamin: identity.jenisKelamin || null,
    usia: identity.usia ? Number(identity.usia) : null,
    pekerjaan: identity.pekerjaan || null,
    selected_wallets: selectedWallets,
    scores: scores,
    created_at: new Date().toISOString(),
  }

  const { error } = await supabase
    .from(TABLE)
    .upsert(payload, { onConflict: 'email' })

  if (error) throw error
}

/**
 * Ambil semua response dari website (Supabase).
 * @returns {Array} - array of response objects
 */
export async function fetchWebsiteResponses() {
  const { data, error } = await supabase
    .from(TABLE)
    .select('id, nama, email, created_at, selected_wallets, scores')
    .order('created_at', { ascending: true })

  if (error) throw error
  return data || []
}

/**
 * Hapus response berdasarkan ID.
 * @param {string} id 
 */
export async function deleteResponse(id) {
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq('id', id)

  if (error) throw error
}
