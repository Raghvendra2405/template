export const services = [
  ['General dentistry', 'checkup',
    'Your visit includes a dental exam, a conversation about your home routine and a plan for any follow-up care. We can also arrange a professional cleaning.'],
  ['Smile design', 'smile',
    'We’ll explore your goals and use digital images to plan the shape and shade of your teeth. You can compare options such as whitening, bonding and veneers.'],
  ['Dental implants', 'implant',
    'We’ll review your scans and discuss whether an implant could support a replacement tooth. Your plan will cover placement, healing and the final crown.'],
  ['Clear aligners', 'aligners',
    'We’ll take a digital impression to assess your bite and plan a sequence of clear trays. Regular visits let us check progress and adjust your plan.'],
  ['Restorative care', 'restoration',
    'We’ll examine the affected tooth and explain the options for restoring its shape and function. Together we’ll choose a material and shade for your restoration.'],
  ['Children’s dentistry', 'children',
    'We make time for children to get comfortable with the chair and instruments. A first visit includes a gentle exam and practical guidance for brushing at home.']
]
export const slides = [
  ['General dentistry', 'Your first', 'checkup.',
    'We’ll check your teeth and gums, show you what we see on your scans and give you a written estimate before you decide on treatment.',
    ['Enamel', 'Enamel covers the visible part of your tooth. A routine exam helps us spot early changes in its surface.'],
    ['Root', 'The root anchors your tooth in the jaw. We check the surrounding gums and bone as part of your exam.'],
    ['Cusp', 'A cusp is a raised part of the chewing surface. Its shape helps you break down food.'],
    ['Neck', 'The neck is where the crown meets the root. We look closely at this area during a gum check.']],
  ['Smile design', 'Veneers,', 'up close.',
    'See how a veneer fits over a tooth. At your consultation, we’ll compare shades and use a digital scan to preview the shape of your smile.',
    ['Veneer', 'A veneer is a thin covering bonded to the front of a tooth. The warm tint shows its position. Your veneer would be matched to your preferred tooth shade.'],
    ['Root', 'We assess the underlying tooth and your bite before planning a cosmetic treatment.'],
    ['Shade', 'We compare shades in natural light to choose a finish that suits your smile.'],
    ['Margin', 'The veneer margin is the edge where the restoration meets the tooth.']],
  ['Restorative dentistry', 'Dental', 'implants.',
    'An implant supports a new crown. We’ll review your scans and explain the steps from placement to fitting your replacement tooth.',
    ['Crown', 'The crown is the visible part of an implant restoration. Its shape and shade are designed to suit your smile.'],
    ['Implant', 'The implant sits in the jaw and supports the replacement tooth. A consultation helps determine whether it suits your needs.'],
    ['Surface', 'The chewing surface is shaped to fit your bite and the opposing tooth.'],
    ['Connector', 'The connector, also called an abutment, joins the implant to its crown.']]
]

export const studios = [
  { name: 'Downtown', address: '24 Willow Street', directions: 'Across from Willow Square, beside the pharmacy.', access: 'Step-free entrance and parking on Level 1.' },
  { name: 'Riverside', address: '18 River Walk', directions: 'On the promenade, two doors from the footbridge.', access: 'Elevator access and a covered drop-off point.' }
]

export const clinicians = [
  {
    name: 'Dr. Maya Ellis', specialty: 'General & family dentistry', experience: 12,
    services: [0, 4, 5], branch: 'Downtown', days: [1, 3, 5],
    bio: 'Maya leads first visits and preventive care. She shows patients their scans and sets aside time for questions, especially for children and anyone returning after a long break.'
  },
  {
    name: 'Dr. Theo Park', specialty: 'Implant & restorative dentistry', experience: 15,
    services: [0, 1, 2, 4], branch: 'Riverside', days: [1, 2, 4],
    bio: 'Theo plans implant restorations and custom crowns. He works with the studio lab to match the shape and shade of each tooth and explains what to expect at every visit.'
  },
  {
    name: 'Dr. Nina Wells', specialty: 'Orthodontics & smile design', experience: 9,
    services: [0, 1, 3], branch: 'Downtown', days: [2, 3, 4],
    bio: 'Nina uses digital impressions to help patients compare aligners, bonding and whitening. She specializes in small changes that preserve the character of a smile.'
  }
]

export const visits = [
  { duration: 45, fee: 85, steps: ['Discuss your dental history and any changes you’ve noticed.', 'Have your teeth, gums and bite checked.', 'Review your results and plan any cleaning or follow-up visits.'] },
  { duration: 60, fee: 150, steps: ['Compare shades and shapes using photos and a digital scan.', 'Review a preview of your smile and choose a treatment.', 'For veneers, the dentist fits and bonds the finished shells at a later visit.'] },
  { duration: 60, fee: 180, steps: ['Review scans with your dentist to plan the position of the implant.', 'At a separate visit, the dentist places the implant and checks healing over time.', 'Once the implant is ready, the dentist fits your custom crown.'] },
  { duration: 45, fee: 120, steps: ['Have your bite checked and a digital impression taken.', 'Review the planned movements and try on your first set of trays.', 'Change trays on your agreed schedule and return for progress checks.'] },
  { duration: 45, fee: 95, steps: ['Examine the affected tooth and compare filling and crown options.', 'The dentist prepares the tooth and places a filling or takes a scan for a crown.', 'Check the fit and bite after the restoration is in place.'] },
  { duration: 30, fee: 65, steps: ['Meet the dentist and try the chair and mirror together.', 'The dentist checks your child’s teeth and gums at their pace.', 'Practice brushing and discuss the next visit.'] }
]

export const reviews = [
  { name: 'Leah M.', service: 0, doctor: 0, text: 'I’d put off a checkup for years. Maya pulled up my scan, explained what she was seeing and let me ask every question on my list. I left with a plan I could actually follow.' },
  { name: 'Jamie R.', service: 2, doctor: 1, text: 'Theo showed me how the crown would fit next to my other teeth. We spent a whole appointment getting the shade right. I love how natural the result looks.' },
  { name: 'Priya S.', service: 3, doctor: 2, text: 'The digital preview helped me understand what the aligners would change. Nina worked around my travel schedule and made the follow-up visits easy.' },
  { name: 'Sam K.', service: 5, doctor: 0, text: 'My daughter got to try the little mirror first. By the end she was showing Maya how she brushes her own teeth. She’s already asking when we can go back.' }
]
