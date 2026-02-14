
export const CLASS_FLOW = [
    'KG1',
    'KG2',
    'KG3',
    'Primary1',
    'Primary2',
    'Primary3',
    'Primary4',
    'Primary5',
    'Primary6',
    'JSS1',
    'JSS2',
    'JSS3',
    'SSS1',
    'SSS2',
    'SSS3'
];

export const getNextClass = (currentClass: string): string | 'GRADUATED' | null => {
    const index = CLASS_FLOW.indexOf(currentClass);
    if (index === -1) return null; // Invalid class

    if (index === CLASS_FLOW.length - 1) {
        return 'GRADUATED';
    }

    return CLASS_FLOW[index + 1];
};

export const TERM_FLOW = ['First Term', 'Second Term', 'Third Term'];
