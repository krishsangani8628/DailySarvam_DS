/*
 * Copyright (c) 2026 Krish Sangani.
 * Project: DailySarvam
 * Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
 * See the root LICENSE file for applicable terms.
 */
// DailySarvam — sample issues for a first look at the product.
//
// Open any page with ?demo=1 in demo mode (no Supabase configured) and four
// realistic issues are written to this device's local store: an appliance
// repair with a changed quotation, a plumber who did not come, a society
// water complaint and a customer who paid part of what they owe.
// Nothing is written to a real workspace, and nothing is sent anywhere.

import { issueService } from './issue-store.js';
import { normalizeIssue, STATUS } from './issue-engine.js';

const KEY = 'ds_demo_seeded_v1';

export async function seedDemoIfAsked(appState) {
  let asked = false;
  try { asked = new URLSearchParams(location.search).get('demo') === '1'; } catch { /* ignore */ }
  if (!asked) return false;
  try { if (localStorage.getItem(KEY)) return false; } catch { return false; }

  const ws = appState.workspace.id;
  const user = appState.user.id;
  const day = 24 * 3600 * 1000;
  const at = (days, hour = 10) => { const d = new Date(Date.now() + days * day); d.setHours(hour, 0, 0, 0); return d.toISOString(); };

  const ac = await issueService.create({
    workspaceId: ws, userId: user, lang: 'gu',
    input: normalizeIssue({ workspaceId: ws, title: 'AC ઠંડું નથી કરતું', category: 'appliance',
      description: 'ટેકનિશિયને કાલે સવારે આવવાનું કહ્યું હતું. પહેલાં ₹1,500 કહ્યું, પછી ₹2,500 કહે છે.',
      urgency: 'high', location: 'ફ્લેટ 402', responsibleParty: 'ટેકનિશિયન — રમેશ',
      nextAction: 'લખીને ભાવ લો અને આવવાનો સમય નક્કી કરો', followUpAt: at(1, 9) }),
    extraction: { category: 'appliance', title: 'AC ઠંડું નથી કરતું', description: 'ટેકનિશિયને કાલે સવારે આવવાનું કહ્યું હતું.',
      urgency: 'high', location: 'ફ્લેટ 402',
      amounts: [{ kind: 'quote', amount: 1500 }, { kind: 'revised_quote', amount: 2500 }],
      commitments: [{ madeBy: 'ટેકનિશિયન — રમેશ', promise: 'કાલે સવારે AC જોવા આવવું', dueAt: at(1, 9) }],
      parties: [{ name: 'ટેકનિશિયન — રમેશ', role: 'technician', phone: null }] }
  });
  await issueService.setStatus(ac, STATUS.ACTION_IN_PROGRESS, { userId: user });

  const plumber = await issueService.create({
    workspaceId: ws, userId: user, lang: 'gu',
    input: normalizeIssue({ workspaceId: ws, title: 'પ્લમ્બર આવ્યો નહીં — બાથરૂમમાં નળ લીક', category: 'plumbing',
      description: 'ગઈકાલે આવવાનું કહ્યું હતું પણ આવ્યો નહીં.', urgency: 'normal',
      location: 'બાથરૂમ', responsibleParty: 'પ્લમ્બર — કિશોર', followUpAt: at(-1, 10),
      nextAction: 'ફોન કરીને આજનો સમય નક્કી કરો' }),
    extraction: { category: 'plumbing', title: 'પ્લમ્બર આવ્યો નહીં', description: 'ગઈકાલે આવવાનું કહ્યું હતું પણ આવ્યો નહીં.',
      urgency: 'normal', location: 'બાથરૂમ',
      commitments: [{ madeBy: 'પ્લમ્બર — કિશોર', promise: 'બાથરૂમનો નળ બદલવા આવવું', dueAt: at(-1, 10) }],
      amounts: [], parties: [{ name: 'પ્લમ્બર — કિશોર', role: 'plumber', phone: null }] }
  });

  const water = await issueService.create({
    workspaceId: ws, userId: user, lang: 'gu',
    input: normalizeIssue({ workspaceId: ws, title: 'સોસાયટીમાં ત્રણ દિવસથી પાણી નથી', category: 'water_supply',
      description: 'મેનેજરને કહ્યું પણ કોઈ જવાબ નથી.', urgency: 'high',
      location: 'B વિંગ, ફ્લેટ 402', responsibleParty: 'સોસાયટી મેનેજર',
      followUpAt: at(0, 18), nextAction: 'સોસાયટી ઓફિસ પાસેથી લેખિત અપડેટ માંગો' }),
    extraction: { category: 'water_supply', title: 'સોસાયટીમાં પાણી નથી', description: 'ત્રણ દિવસથી પાણી નથી આવતું.',
      urgency: 'high', location: 'B વિંગ, ફ્લેટ 402', amounts: [], commitments: [], parties: [] }
  });
  await issueService.setStatus(water, STATUS.ESCALATION_REQUIRED, { userId: user });

  const shop = await issueService.create({
    workspaceId: ws, userId: user, lang: 'gu',
    input: normalizeIssue({ workspaceId: ws, title: 'ગ્રાહક પાસે ₹12,000 બાકી', category: 'customer_payment',
      description: 'INV-001. આજે ₹4,000 આપ્યા.', urgency: 'normal',
      responsibleParty: 'શાહ ટ્રેડર્સ', nextAction: 'બાકી રકમની યાદ અપાવો', followUpAt: at(2, 11) }),
    extraction: { category: 'customer_payment', title: 'ગ્રાહક પાસે ₹12,000 બાકી', description: 'INV-001',
      urgency: 'normal', amounts: [{ kind: 'invoice', amount: 12000, note: 'INV-001' }, { kind: 'payment', amount: 4000, note: 'UPI' }],
      commitments: [], parties: [{ name: 'શાહ ટ્રેડર્સ', role: 'customer', phone: null }] }
  });
  await issueService.setStatus(shop, STATUS.FOLLOW_UP_REQUIRED, { userId: user });

  // one issue that was really resolved, to show the confirmed-closure path
  const done = await issueService.create({
    workspaceId: ws, userId: user, lang: 'gu',
    input: normalizeIssue({ workspaceId: ws, title: 'કચરો ઉપાડ ફરી શરૂ થયો', category: 'garbage',
      description: 'સોસાયટીમાં કચરો ઉપાડ ત્રણ દિવસ બંધ હતો.', urgency: 'normal',
      responsibleParty: 'સફાઈ કર્મચારી', nextAction: 'બે દિવસ જોઈ લેવું', followUpAt: at(-3) }),
    extraction: null
  });
  await issueService.proposeResolution(done, { userId: user, notes: 'કચરો ઉપાડ ફરી શરૂ થયો' });
  await issueService.confirmClosure(await issueService.get(done.id), { userId: user, notes: 'બે દિવસથી નિયમિત ઉપાડ થાય છે' });

  try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
  return true;
}
