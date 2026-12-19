export default function Heading({ title, isPageTop }: Readonly<{ title: string, isPageTop?: boolean }>) {
    const spacing = isPageTop ? 'mt-8 sm:mt-8 md:mt-1 sm:text-3xl text-2xl' : 'mt-8 md:mt-8 sm:text-2xl text-xl';
    return <h2 className={`section-header text-slate-800 font-semibold mb-6 leading-8 sm:leading-10 ${spacing}`}>{title}</h2>;
}
