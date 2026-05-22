const CATEGORIES = {
  'Food & Drink': [
    'restaurants', 'cafes', 'bakeries', 'bars', 'pizza places',
    'food trucks', 'delis', 'ice cream shops', 'diners', 'sandwich shops',
  ],
  'Health & Beauty': [
    'hair salons', 'nail salons', 'barbershops', 'spas', 'tattoo shops',
    'massage therapy', 'tanning salons', 'beauty salons', 'eyebrow threading',
  ],
  'Home Services': [
    'plumbers', 'electricians', 'roofers', 'general contractors', 'landscapers',
    'painters', 'handymen', 'HVAC', 'pest control', 'carpet cleaning',
    'pressure washing', 'fence contractors', 'window cleaning',
  ],
  'Auto': [
    'auto repair', 'car washes', 'tire shops', 'auto detailing',
    'oil change', 'transmission repair', 'body shops', 'towing',
  ],
  'Fitness': [
    'gyms', 'yoga studios', 'martial arts', 'dance studios',
    'personal trainers', 'crossfit', 'pilates', 'boxing gyms',
  ],
  'Professional Services': [
    'accountants', 'lawyers', 'insurance agents', 'real estate agents',
    'financial advisors', 'bookkeepers', 'tax preparers', 'notary',
  ],
  'Medical & Wellness': [
    'dentists', 'chiropractors', 'optometrists', 'veterinarians',
    'physical therapy', 'acupuncture', 'counseling', 'urgent care',
  ],
  'Retail': [
    'clothing stores', 'florists', 'gift shops', 'jewelry stores',
    'antique shops', 'bookstores', 'hardware stores', 'thrift stores',
  ],
  'Events & Creative': [
    'photographers', 'wedding planners', 'catering', 'event venues',
    'videographers', 'DJs', 'florists', 'balloon artists',
  ],
  'Child & Pet': [
    'child care', 'dog grooming', 'pet stores', 'tutoring',
    'dog trainers', 'boarding kennels', 'daycares',
  ],
  'Faith & Community': [
    'churches', 'baptist churches', 'catholic churches', 'evangelical churches',
    'pentecostal churches', 'non-denominational churches', 'mosques', 'synagogues',
    'temples', 'hindu temples', 'buddhist temples', 'seventh day adventist',
    'community centers', 'cultural centers',
  ],
  'Nonprofits & Organizations': [
    'nonprofit organizations', 'food banks', 'homeless shelters', 'animal shelters',
    'youth organizations', 'after school programs', 'senior centers',
    'disability services', 'addiction recovery', 'mental health nonprofits',
    'community foundations', 'volunteer organizations', 'thrift stores',
  ],
};

export default function CategoryPicker({ selected, onSelect }) {
  return (
    <div className="category-picker">
      <div className="category-picker-header">
        <span className="category-picker-title">Browse Categories</span>
        <span className="category-picker-hint">Click any to fill the search</span>
      </div>
      <div className="category-groups">
        {Object.entries(CATEGORIES).map(([group, items]) => (
          <div key={group} className="category-group">
            <div className="category-group-label">{group}</div>
            <div className="category-chips">
              {items.map(item => (
                <button
                  key={item}
                  type="button"
                  className={`category-chip${selected === item ? ' active' : ''}`}
                  onClick={() => onSelect(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
