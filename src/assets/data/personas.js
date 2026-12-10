// Quiz result types. The letter is the quiz question type, vibe matches the backend place vibe.
const personas = {
  A: {
    vibe: 'analytical',
    name: 'Analytical',
    text: 'You like facts, planning and understanding how things work. Museums, ancient engineering and places with a story to dig into fit you best.',
    nameAr: 'تحليلي',
    textAr: 'تحب الحقائق والتخطيط وفهم كيف تعمل الأشياء. المتاحف والهندسة القديمة والأماكن التي لها قصة تناسبك أكثر.'
  },
  B: {
    vibe: 'organized',
    name: 'Organized',
    text: 'You like a clear plan and a well run day. Well known landmarks, guided visits and routes that are easy to follow fit you best.',
    nameAr: 'منظم',
    textAr: 'تحب خطة واضحة ويومًا منظمًا. المعالم الشهيرة والزيارات المصحوبة بمرشد والمسارات السهلة تناسبك أكثر.'
  },
  C: {
    vibe: 'social',
    name: 'Social',
    text: 'You enjoy people, energy and shared experiences. Lively places, beaches, markets and group friendly spots fit you best.',
    nameAr: 'اجتماعي',
    textAr: 'تستمتع بالناس والحيوية والتجارب المشتركة. الأماكن النابضة والشواطئ والأسواق والأماكن المناسبة للمجموعات تناسبك أكثر.'
  },
  D: {
    vibe: 'creative',
    name: 'Creative',
    text: 'You look for beauty, art and the unusual. Photogenic places, architecture and quiet corners fit you best.',
    nameAr: 'إبداعي',
    textAr: 'تبحث عن الجمال والفن وغير المألوف. الأماكن المصورة والعمارة والزوايا الهادئة تناسبك أكثر.'
  }
}

// The name and text in the language on screen.
export const personaName = (persona, lang) => (lang === 'ar' ? persona.nameAr : persona.name)
export const personaText = (persona, lang) => (lang === 'ar' ? persona.textAr : persona.text)

export default personas
