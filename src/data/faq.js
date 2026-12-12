export const faqGroups = [
  {
    id: 'booking',
    title: 'Booking a vehicle',
    items: [
      {
        q: 'How far in advance should I book?',
        a: 'Most cars can be reserved the same day. For weekends, holidays and the S-Class or 911, we recommend booking two to three days ahead so you get the exact car you want.',
      },
      {
        q: 'Can I book for someone else?',
        a: 'Yes. Enter the driver’s details at checkout and make sure they bring their own licence and ID to the pick-up. The payment card holder must be present at collection.',
      },
      {
        q: 'Do you deliver the car to my address?',
        a: 'We deliver anywhere inside the city and to both airports. Choose your pick-up address in the search bar and the delivery fee is included in the quoted price.',
      },
    ],
  },
  {
    id: 'payment',
    title: 'Payment methods',
    items: [
      {
        q: 'Which payment methods do you accept?',
        a: 'All major credit and debit cards. A pre-authorisation equal to the rental total plus the security deposit is placed on the card at pick-up and released after return.',
      },
      {
        q: 'When am I charged?',
        a: 'Your card is charged when you collect the vehicle. Online booking only reserves the car — nothing is taken at the time of reservation.',
      },
      {
        q: 'Is a deposit required?',
        a: 'A refundable security deposit applies to every rental. The amount depends on the vehicle group and is shown before you confirm.',
      },
    ],
  },
  {
    id: 'cancellation',
    title: 'Cancellation',
    items: [
      {
        q: 'Can I change or cancel my booking?',
        a: 'Change or cancel free of charge up to 72 hours before the pick-up time. Inside 72 hours we charge one rental day.',
      },
      {
        q: 'What if my flight is delayed?',
        a: 'Send us your flight number and we will hold the car. Airport pick-ups include 60 minutes of free waiting time after landing.',
      },
    ],
  },
  {
    id: 'requirements',
    title: 'Rental requirements',
    items: [
      {
        q: 'What do I need to bring?',
        a: 'A valid driving licence held for at least two years, a passport or national ID, and the payment card used for the booking.',
      },
      {
        q: 'What is the minimum age?',
        a: 'Drivers must be 25 or older. Drivers aged 23 to 24 can rent selected models with a young-driver fee.',
      },
      {
        q: 'Are there mileage limits?',
        a: 'Every rental includes 250 km per day. Additional kilometres are billed at a flat rate shown in your confirmation.',
      },
    ],
  },
  {
    id: 'insurance',
    title: 'Insurance',
    items: [
      {
        q: 'Is insurance included?',
        a: 'Third-party liability and theft protection are always included. Collision damage cover is included with an excess that can be reduced to zero at pick-up.',
      },
      {
        q: 'What is not covered?',
        a: 'Damage caused by driving under the influence, off-road use, or unauthorised drivers is not covered by any of our protection packages.',
      },
    ],
  },
  {
    id: 'pickup',
    title: 'Vehicle pickup and return',
    items: [
      {
        q: 'How does pick-up work?',
        a: 'We meet you at the address you chose, hand over the keys after a short walkaround, and you drive away. The whole handover takes about ten minutes.',
      },
      {
        q: 'Do I need to return the car with a full tank?',
        a: 'Yes, return it at the same fuel or charge level. If it is lower we refuel and charge the difference plus a small service fee.',
      },
      {
        q: 'What happens if I return late?',
        a: 'We allow a 29-minute grace period. After that we charge one additional rental day, so it is usually cheaper to extend in advance.',
      },
    ],
  },
]

export const homeFaqs = [
  faqGroups[0].items[0],
  faqGroups[2].items[0],
  faqGroups[3].items[0],
  faqGroups[4].items[0],
  faqGroups[5].items[0],
]
