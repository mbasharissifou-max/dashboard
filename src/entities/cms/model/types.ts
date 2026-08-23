export interface CmsPage {
  slug: string;
  title: string;
  description: string;
  icon: 'help-circle' | 'shield' | 'file-text';
  content: string;
}

export const cmsPages: CmsPage[] = [
  {
    slug: 'faqs',
    title: 'FAQs',
    description: 'Manage frequently asked questions',
    icon: 'help-circle',
    content: '',
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    description: 'Update data & privacy information',
    icon: 'shield',
    content: '',
  },
  {
    slug: 'terms',
    title: 'Terms & Conditions',
    description: 'Edit platform usage terms',
    icon: 'file-text',
    content: '',
  },
];
