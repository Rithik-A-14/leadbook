import bcrypt from 'bcryptjs';
import { config } from '../config/env.js';
import { pool } from '../config/db.js';

const DEMO_EMAIL = process.env.DEMO_EMAIL || 'demo@leadbook.local';
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'LeadbookDemo!2026';

const DEMO_LEADS = [
  { name: 'Claire Mercer · Studio Mercer', email: 'claire@studiomercer.co', phone: '+1 415 555 0101', stage: 'new', priority: 'high', source: 'referral', value: 5200, daysAgo: 2 },
  { name: 'Samira Patel · Alder Coffee Co.', email: 'samira@aldercoffee.com', phone: '+1 503 555 0102', stage: 'new', priority: 'medium', source: 'website', value: 3200, daysAgo: 5 },
  { name: 'Maya Lin · Brightleaf Architecture', email: 'maya@brightleafarch.com', phone: '+1 206 555 0103', stage: 'qualified', priority: 'high', source: 'linkedin', value: 14000, daysAgo: 8 },
  { name: 'Devon Brooks · Kestrel Design Lab', email: 'devon@kestrellab.io', phone: '+1 312 555 0104', stage: 'proposal', priority: 'high', source: 'referral', value: 11500, daysAgo: 11 },
  { name: 'Nina Alvarez · Harbor Books', email: 'nina@harborbooks.org', phone: '+1 617 555 0105', stage: 'proposal', priority: 'medium', source: 'email', value: 8000, daysAgo: 14 },
  { name: 'Omar Hassan · Northwind Freight', email: 'omar@northwindfreight.com', phone: '+1 214 555 0106', stage: 'won', priority: 'high', source: 'website', value: 12000, daysAgo: 18 },
  { name: 'Priya Nair · Halcyon Bakery', email: 'priya@halcyonbakery.com', phone: '+1 646 555 0107', stage: 'new', priority: 'low', source: 'website', value: 2400, daysAgo: 3 },
  { name: 'Grant Kowalski · Redwood Logistics', email: 'grant@redwoodlog.com', phone: '+1 404 555 0108', stage: 'qualified', priority: 'high', source: 'cold_call', value: 16500, daysAgo: 21 },
  { name: 'Elena Rostova · Crestline Solar', email: 'elena@crestlinesolar.com', phone: '+1 303 555 0109', stage: 'proposal', priority: 'medium', source: 'linkedin', value: 18000, daysAgo: 24 },
  { name: 'Hannah Cho · Pine & Loom', email: 'hannah@pineandloom.com', phone: '+1 512 555 0110', stage: 'won', priority: 'medium', source: 'referral', value: 7500, daysAgo: 29 },
  { name: 'Luis Ortega · Copper Kettle Catering', email: 'luis@copperkettle.co', phone: '+1 310 555 0111', stage: 'lost', priority: 'low', source: 'cold_call', value: 3800, daysAgo: 33 },
  { name: 'Tessa Wright · Fieldnote Press', email: 'tessa@fieldnotepress.com', phone: '+1 612 555 0112', stage: 'qualified', priority: 'medium', source: 'email', value: 6200, daysAgo: 16 },
  { name: 'Rosa Delgado · Sunbeam Nursery', email: 'rosa@sunbeamnursery.com', phone: '+1 503 555 0113', stage: 'new', priority: 'medium', source: 'other', value: 2900, daysAgo: 6 },
  { name: 'Dr. Arjun Patel · Beacon Dental', email: 'arjun@beacondental.com', phone: '+1 617 555 0114', stage: 'proposal', priority: 'high', source: 'referral', value: 19200, daysAgo: 26 },
  { name: 'Jade Kim · Larkspur Events', email: 'jade@larkspurevents.co', phone: '+1 415 555 0115', stage: 'won', priority: 'medium', source: 'website', value: 9400, daysAgo: 37 },
  { name: 'Cole Bennett · Ironwood Fitness', email: 'cole@ironwoodfit.com', phone: '+1 303 555 0116', stage: 'lost', priority: 'low', source: 'linkedin', value: 4500, daysAgo: 42 },
  { name: 'Dr. Mei Chen · Meadowbrook Vet', email: 'mei@meadowbrookvet.com', phone: '+1 206 555 0117', stage: 'qualified', priority: 'medium', source: 'website', value: 5800, daysAgo: 19 },
  { name: 'Anika Rao · Stillwater Yoga', email: 'anika@stillwateryoga.com', phone: '+1 512 555 0118', stage: 'new', priority: 'low', source: 'email', value: 1800, daysAgo: 4 },
  { name: 'Theo Vance · Bramble & Co.', email: 'theo@brambleco.com', phone: '+1 312 555 0119', stage: 'proposal', priority: 'medium', source: 'referral', value: 10200, daysAgo: 31 },
  { name: 'Sofia Rossi · Marigold Studio', email: 'sofia@marigoldstudio.co', phone: '+1 646 555 0120', stage: 'won', priority: 'high', source: 'linkedin', value: 13500, daysAgo: 45 },
  { name: 'Ben Carter · Cedar Creek Realty', email: 'ben@cedarcreekrealty.com', phone: '+1 404 555 0121', stage: 'qualified', priority: 'high', source: 'cold_call', value: 15000, daysAgo: 27 },
  { name: 'Nora Lindqvist · Oakhaven Interiors', email: 'nora@oakhaven.design', phone: '+1 310 555 0122', stage: 'new', priority: 'medium', source: 'other', value: 6700, daysAgo: 9 },
  { name: 'Eliot Park · Solstice Roasters', email: 'eliot@solsticeroasters.com', phone: '+1 612 555 0123', stage: 'lost', priority: 'low', source: 'email', value: 3100, daysAgo: 51 },
  { name: 'Kate Gallagher · Harborline Marine', email: 'kate@harborlinemarine.com', phone: '+1 206 555 0124', stage: 'won', priority: 'high', source: 'referral', value: 21000, daysAgo: 54 },
];

const DEAL_STAGE_MAP = {
  new: 'New',
  qualified: 'Qualified',
  proposal: 'Proposal',
  won: 'Won',
  lost: 'Lost',
};

const TAG_SETS = [
  ['client', 'retainer'],
  ['lead', 'inbound'],
  ['vip', 'referral'],
  ['design', 'consulting'],
  ['follow-up', 'q1'],
  ['archive'],
];

const NOTE_TEMPLATES = [
  'Discovery call wrapped cleanly. Wants a two-phase kickoff starting first week of next month.',
  'Requested two case studies showing before/after conversion lifts on similar retainer engagements.',
  'Prefers concise async Loom walkthroughs over recurring Tuesday status meetings.',
  'Budget approved up to $15k; waiting on final sign-off from finance.',
  'Revisit after their quarterly leadership offsite—key decision maker is traveling until Thursday.',
  'Open to starting with a 2-week paid audit before committing to a quarterly retainer.',
  'Asked for an itemized breakdown of onboarding hours vs. ongoing monthly support.',
  'Referred by an existing client—high trust, wants a streamlined SOW.',
];

const TASK_TITLES = [
  'Send revised scope and milestone timeline',
  'Follow up on open proposal',
  'Share signed SOW and kickoff checklist',
  'Prepare 30-min discovery call agenda',
  'Send quarterly retainer check-in',
  'Confirm deposit invoice receipt',
  'Record 4-min Loom walkthrough of audit',
  'Check in on legal review status',
];

const EMAIL_PURPOSES = ['follow_up', 'proposal', 'check_in', 'thank_you', 'intro'];
const EMAIL_TONES = ['warm', 'direct', 'formal'];

const EMAIL_BODIES = [
  (firstName, company) =>
    `Hi ${firstName},\n\nGreat speaking with you earlier about ${company}'s Q2 goals. I put together the two-phase scope we discussed—let me know if Thursday at 10am works to walk through it.\n\nBest,\nAlex`,
  (firstName, company) =>
    `Hi ${firstName},\n\nChecking in on the proposal I sent over for ${company}. Happy to trim phase one if you want to start smaller and expand once we see early results.\n\nBest,\nAlex`,
  (firstName, company) =>
    `Hi ${firstName},\n\nQuick note to share the updated timeline and deliverables for ${company}. Everything is ready on my end whenever your team signs off.\n\nBest,\nAlex`,
  (firstName, company) =>
    `Hi ${firstName},\n\nThanks again for the warm intro. Looking forward to helping ${company} streamline the pipeline workflow this quarter.\n\nBest,\nAlex`,
];

function daysFromToday(offsetDays) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function timestampDaysAgo(daysAgo) {
  return new Date(Date.now() - daysAgo * 86400 * 1000);
}

async function seedDemo() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, config.bcryptSaltRounds);
    const userRes = await client.query(
      `INSERT INTO users (email, password_hash, provider, display_name, company)
       VALUES ($1, $2, 'email', $3, $4)
       ON CONFLICT (email)
       DO UPDATE SET password_hash = EXCLUDED.password_hash,
                     display_name = EXCLUDED.display_name,
                     company = EXCLUDED.company
       RETURNING id, email`,
      [DEMO_EMAIL, passwordHash, 'Alex Rivera', 'Rivera Advisory']
    );
    const userId = userRes.rows[0].id;

    // Clear existing demo records for an idempotent reset
    for (const table of ['emails', 'tasks', 'notes', 'deals', 'contacts', 'leads']) {
      await client.query(`DELETE FROM ${table} WHERE user_id = $1`, [userId]);
    }

    const leadIds = [];
    const stageCounts = {};

    for (let i = 0; i < DEMO_LEADS.length; i += 1) {
      const lead = DEMO_LEADS[i];
      const createdAt = timestampDaysAgo(lead.daysAgo ?? i + 1);
      const [personPart, companyPart] = lead.name.split(' · ');
      const firstName = (personPart || lead.name).replace(/^Dr\.\s+/, '').split(' ')[0];
      const companyName = companyPart || lead.name;

      const expectedCloseDate = daysFromToday(((i % 6) + 1) * 7);
      const leadNote = `${companyName}: ${NOTE_TEMPLATES[i % NOTE_TEMPLATES.length]}`;

      const leadRes = await client.query(
        `INSERT INTO leads (user_id, name, email, phone, stage, priority, source, value, expected_close_date, notes, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11)
         RETURNING id`,
        [userId, lead.name, lead.email, lead.phone, lead.stage, lead.priority, lead.source, lead.value, expectedCloseDate, leadNote, createdAt]
      );
      const leadId = leadRes.rows[0].id;
      leadIds.push(leadId);

      // Deal per lead (24 deals across all 5 pipeline stages)
      const dealStage = DEAL_STAGE_MAP[lead.stage] || 'New';
      const order = stageCounts[dealStage] || 0;
      stageCounts[dealStage] = order + 1;
      await client.query(
        `INSERT INTO deals (user_id, lead_id, stage, "order", value, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $6)`,
        [userId, leadId, dealStage, order, lead.value, createdAt]
      );

      // Contact per lead (24 contacts with tags & favorites)
      await client.query(
        `INSERT INTO contacts (user_id, name, email, phone, tags, favorite)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          userId,
          lead.name,
          lead.email,
          lead.phone,
          TAG_SETS[i % TAG_SETS.length],
          i % 4 === 0,
        ]
      );

      // Note per lead (24 notes, pinned every 5th)
      await client.query(
        `INSERT INTO notes (user_id, lead_id, content, pinned, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $5)`,
        [
          userId,
          leadId,
          `${companyName}: ${NOTE_TEMPLATES[i % NOTE_TEMPLATES.length]}`,
          i % 5 === 0,
          createdAt,
        ]
      );

      // Task per lead (24 tasks across overdue, today, pending, in_progress, completed)
      let status = 'pending';
      let completed = false;
      let dueDate = daysFromToday((i % 7) + 1);
      if (i % 6 === 0) {
        dueDate = daysFromToday(-((i % 5) + 1)); // overdue
      } else if (i % 6 === 1) {
        dueDate = daysFromToday(0); // today
      } else if (i % 6 === 2) {
        status = 'in_progress';
      } else if (i % 6 === 3) {
        status = 'completed';
        completed = true;
        dueDate = daysFromToday(-2);
      }

      await client.query(
        `INSERT INTO tasks (user_id, lead_id, title, due_date, status, priority, completed)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          userId,
          leadId,
          `${TASK_TITLES[i % TASK_TITLES.length]} — ${lead.name}`,
          dueDate,
          status,
          lead.priority,
          completed,
        ]
      );

      // 22 generated demo emails
      if (i < 22) {
        const purpose = EMAIL_PURPOSES[i % EMAIL_PURPOSES.length];
        const tone = EMAIL_TONES[i % EMAIL_TONES.length];
        const bodyBuilder = EMAIL_BODIES[i % EMAIL_BODIES.length];
        await client.query(
          `INSERT INTO emails (user_id, lead_id, subject, body, purpose, tone, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            userId,
            leadId,
            `${companyName} — ${TASK_TITLES[i % TASK_TITLES.length]}`,
            bodyBuilder(firstName, companyName),
            purpose,
            tone,
            createdAt,
          ]
        );
      }
    }

    await client.query('COMMIT');
    console.log(
      `Seeded demo account ${DEMO_EMAIL}: 24 leads, 24 deals, 24 contacts, 24 notes, 24 tasks, 22 emails.`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Demo seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDemo();
