export interface Messages {
  site: {
    name: string;
    description: string;
  };
  organization: {
    name: string;
  };
  llms: {
    languages: string;
    pages: string;
  };
  nav: {
    home: string;
    about: string;
    blog: string;
    services: string;
    contact: string;
  };
  footer: {
    rights: string;
  };
  home: {
    title: string;
    description: string;
  };
  hero: {
    title: string;
    subtitle: string;
  };
  language: {
    picker: string;
  };
  notFound: {
    title: string;
    message: string;
    backHome: string;
  };
}
