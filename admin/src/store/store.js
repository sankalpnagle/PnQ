import { create } from 'zustand';
import { format, startOfDay } from 'date-fns';
import {
    fetchAllCompanyData,
    fetchCategoryData,
    fetchCityData,
    fetchClientData,
    fetchCompanyData,
    fetchLanguageData,
    fetchProminenceData,
    fetchPubGroupData,
    fetchPublicationData,
    fetchPublicationGroupData,
    fetchPublicationOnlineData,
    fetchSubcategoryData,
    fetchSubjectData,
    fetchTonesData,
    fetchUsersData,
    fetchStateData,
    fetchPublicationPrintData,

    // mailer api
    fetchMailerLogicData,
    fetchMailerFormatData,
    fetchClientGroupData,
} from '../services/apiServices';

// Helper function to parse comma-separated string
const parseCommaSeparatedString = value => {
    if (typeof value === 'string') {
        return value;
    }
    if (Array.isArray(value)) {
        return value.join(',');
    }
    return String(value || '');
};

// Date format constant
const DATE_FORMAT = 'yyyy-MM-dd HH:mm';

// Initialize dates
const day = new Date(); // Current date and time
const beginningOfDay = startOfDay(day);

// Initial state for elastic filters
const elasticInitialState = {
    companyIds: '',
    clientId: '',
    startDate: format(beginningOfDay, DATE_FORMAT),
    endDate: format(day, DATE_FORMAT),
    articleIds: '',
    articleType: 'print',
};

const useStore = create((set, get) => ({
    clientData: [],
    cityData: [],
    pubGroupData: [],
    companyData: [],
    allCompanyData: [],
    usersData: [],
    categoryData: [],
    languageData: [],
    publicationGroupData: [],
    publicationData: [],
    publicationOnlineData: [],
    publicationPrintData: [],
    subjectData: [],
    tonesData: [],
    prominenceData: [],
    subcategoryData: [],
    mailerLogicData: [],
    mailerFormatData: [],
    clientGroupData: [],
    stateData: [],
    fromDate: null,
    toDate: null,
    lastClientId: null,
    lastPubGroupId: null,
    globalDateRange: {
        startDate: startOfDay(new Date()).toISOString(),
        endDate: new Date().toISOString(),
    },

    // Elastic store state
    ...elasticInitialState,

    // mailer api
    clientLoading: false,
    cityLoading: false,
    pubGroupLoading: false,
    companyLoading: false,
    userLoading: false,
    categoryLoading: false,
    languageLoading: false,
    publicationGroupLoading: false,
    publicationLoading: false,
    publicationOnlineLoading: false,
    publicationPrintLoading: false,
    subjectLoading: false,
    tonesLoading: false,
    prominenceLoading: false,
    subCategoryLoading: false,
    allCompanyDataLoading: false,
    // mailer apis
    mailerLogicLoading: false,
    mailerFormatLoading: false,
    clientGroupLoading: false,
    stateLoading: false,

    // globe states
    setFromDate: date => set({ fromDate: date }),
    setToDate: date => set({ toDate: date }),
    setDateRange: (from, to) => set({ fromDate: from, toDate: to }),
    setGlobalDateRange: range => set({ globalDateRange: range }),

    // Elastic store methods
    setElasticInitialState: () => set(elasticInitialState),
    updateElasticFilters: ({ type, payload }) => {
        const state = get();
        if (type in elasticInitialState) {
            // Handle empty array case
            if (!payload || payload.length === 0) {
                set({ [type]: '' });
            } else {
                // For single values, take the first element; for multiple values, join them
                const value = payload.length === 1 ? payload[0] : payload.join(',');
                set({ [type]: parseCommaSeparatedString(value) });
            }
        } else {
            console.warn('Invalid field type: ' + type);
        }
    },
    clearElasticFilter: type => {
        if (type in elasticInitialState) {
            set({ [type]: '' });
        } else {
            console.warn('Invalid field type: ' + type);
        }
    },
    setElasticDate: ({ from, to }) => {
        const startDate = from ? (typeof from === 'string' ? from : format(from, DATE_FORMAT)) : format(beginningOfDay, DATE_FORMAT);
        const endDate = to ? (typeof to === 'string' ? to : format(to, DATE_FORMAT)) : format(day, DATE_FORMAT);
        set({ startDate, endDate });
    },
    setElasticDateTo: date => {
        const endDate = typeof date === 'string' ? date : format(date, DATE_FORMAT);
        set({ endDate });
    },
    setElasticDateFrom: date => {
        const startDate = typeof date === 'string' ? date : format(date, DATE_FORMAT);
        set({ startDate });
    },

    // api calls with caching
    // Fetch client data
    fetchClientData: async (forceRefresh = false) => {
        const state = get();
        if (!forceRefresh && state.clientData.length) return state.clientData;
        set({ clientLoading: true });
        try {
            const result = await fetchClientData();
            set({ clientData: result });
        } catch (error) {
            console.error('Failed to fetch clientData data:', error);
        } finally {
            set({ clientLoading: false });
        }
    },

    // Fetch city data
    fetchCityData: async () => {
        const state = get();
        if (state.cityData.length) return state.cityData;
        set({ cityLoading: true });
        try {
            const result = await fetchCityData();
            set({ cityData: result });
        } catch (error) {
            console.error('Failed to fetch city data:', error);
        } finally {
            set({ cityLoading: false });
        }
    },

    // Fetch publication group data
    fetchPubGroupData: async () => {
        const state = get();
        if (state.pubGroupData.length) return state.pubGroupData;
        set({ pubGroupLoading: true });
        try {
            const result = await fetchPubGroupData();
            set({ pubGroupData: result });
        } catch (error) {
            console.error('Failed to fetch publication group data:', error);
        } finally {
            set({ pubGroupLoading: false });
        }
    },

    fetchCompanyData: async (clientId, forceRefresh = false) => {
        const state = get();
        if (!forceRefresh && state.companyData.length && state.lastClientId === clientId) return state.companyData;
        set({ clientLoading: true, lastClientId: clientId });
        try {
            const result = await fetchCompanyData(clientId);
            set({ companyData: result });
        } catch (error) {
            console.error('Failed to fetch company data:', error);
        } finally {
            set({ clientLoading: false });
        }
    },
    fetchAllCompanyData: async (forceRefresh = false) => {
        const state = get();
        if (!forceRefresh && state.allCompanyData.length) return state.allCompanyData;
        set({ allCompanyDataLoading: true });
        try {
            const result = await fetchAllCompanyData();
            set({ allCompanyData: result });
        } catch (error) {
            console.error('Failed to fetch company data:', error);
        } finally {
            set({ allCompanyDataLoading: false });
        }
    },

    fetchUsersData: async () => {
        const state = get();
        if (state.usersData.length) return state.usersData;
        set({ userLoading: true });
        try {
            const result = await fetchUsersData();
            set({ usersData: result });
        } catch (error) {
            console.error('Failed to fetch user data:', error);
        } finally {
            set({ userLoading: false });
        }
    },

    fetchCategoryData: async () => {
        const state = get();
        if (state.categoryData.length) return state.categoryData;
        set({ categoryLoading: true });
        try {
            const result = await fetchCategoryData();
            set({ categoryData: result });
        } catch (error) {
            console.error('Failed to fetch category data:', error);
        } finally {
            set({ categoryLoading: false });
        }
    },
    fetchLanguageData: async () => {
        const state = get();
        if (state.languageData.length) return state.languageData;
        set({ languageLoading: true });
        try {
            const result = await fetchLanguageData();
            set({ languageData: result });
        } catch (error) {
            console.error('Failed to fetch language data:', error);
        } finally {
            set({ languageLoading: false });
        }
    },

    fetchPublicationGroupData: async () => {
        const state = get();
        if (state.publicationGroupData.length) return state.publicationGroupData;
        set({ publicationGroupLoading: true });
        try {
            const result = await fetchPublicationGroupData();
            set({ publicationGroupData: result });
        } catch (error) {
            console.error('Failed to fetch publicationGroup data:', error);
        } finally {
            set({ publicationGroupLoading: false });
        }
    },
    fetchPublicationData: async (publicationGroupId, forceRefresh = false) => {
        const state = get();
        if (!forceRefresh && state.publicationData.length && state.lastPubGroupId === publicationGroupId) return state.publicationData;
        set({ publicationLoading: true, lastPubGroupId: publicationGroupId });
        try {
            const result = await fetchPublicationData(publicationGroupId);
            set({ publicationData: result });
        } catch (error) {
            console.error('Failed to fetch publication data:', error);
        } finally {
            set({ publicationLoading: false });
        }
    },
    fetchPublicationPrintData: async (forceRefresh = false) => {
        const state = get();
        if (!forceRefresh && state.publicationData.length && state.lastPubGroupId === 'PRINT_DEFAULT') return state.publicationData;
        set({ publicationPrintLoading: true, lastPubGroupId: 'PRINT_DEFAULT' });
        try {
            const result = await fetchPublicationPrintData();
            set({ publicationData: result });
        } catch (error) {
            console.error('Failed to fetch publication data:', error);
        } finally {
            set({ publicationPrintLoading: false });
        }
    },
    fetchPublicationOnlineData: async () => {
        const state = get();
        if (state.publicationOnlineData.length) return state.publicationOnlineData;
        set({ publicationOnlineLoading: true });
        try {
            const result = await fetchPublicationOnlineData();
            set({ publicationOnlineData: result });
        } catch (error) {
            console.error('Failed to fetch publication online data:', error);
        } finally {
            set({ publicationOnlineLoading: false });
        }
    },
    fetchSubjectData: async () => {
        const state = get();
        if (state.subjectData.length) return state.subjectData;
        set({ subjectLoading: true });
        try {
            const result = await fetchSubjectData();
            set({ subjectData: result });
        } catch (error) {
            console.error('Failed to fetch subject data:', error);
        } finally {
            set({ subjectLoading: false });
        }
    },
    fetchTonesData: async () => {
        const state = get();
        if (state.tonesData.length) return state.tonesData;
        set({ tonesLoading: true });
        try {
            const result = await fetchTonesData();
            set({ tonesData: result });
        } catch (error) {
            console.error('Failed to fetch tones data:', error);
        } finally {
            set({ tonesLoading: false });
        }
    },
    fetchProminenceData: async () => {
        const state = get();
        if (state.prominenceData.length) return state.prominenceData;
        set({ prominenceLoading: true });
        try {
            const result = await fetchProminenceData();
            set({ prominenceData: result });
        } catch (error) {
            console.error('Failed to fetch prominence data:', error);
        } finally {
            set({ prominenceLoading: false });
        }
    },
    fetchSubcategoryData: async () => {
        const state = get();
        if (state.subcategoryData.length) return state.subcategoryData;
        set({ subCategoryLoading: true });
        try {
            const result = await fetchSubcategoryData();
            set({ subcategoryData: result });
        } catch (error) {
            console.error('Failed to fetch subCategory data:', error);
        } finally {
            set({ subCategoryLoading: false });
        }
    },
    fetchMailerLogicData: async () => {
        const state = get();
        set({ mailerLogicLoading: true });
        if (state.mailerLogicData.length) return state.mailerLogicData;
        try {
            const result = await fetchMailerLogicData();
            set({ mailerLogicData: result });
        } catch (error) {
            console.error('Failed to fetch mailer logic data:', error);
        } finally {
            set({ mailerLogicLoading: false });
        }
    },
    fetchMailerFormatData: async logicId => {
        set({ mailerFormatLoading: true });
        try {
            const result = await fetchMailerFormatData(logicId);
            set({ mailerFormatData: result });
        } catch (error) {
            console.error('Failed to fetch mailer format data:', error);
        } finally {
            set({ mailerFormatLoading: false });
        }
    },
    fetchClientGroupData: async () => {
        const state = get();
        if (state.clientGroupData.length) return state.clientGroupData;
        set({ clientGroupLoading: true });
        try {
            const result = await fetchClientGroupData();
            set({ clientGroupData: result });
        } catch (error) {
            console.error('Failed to fetch client group data:', error);
        } finally {
            set({ clientGroupLoading: false });
        }
    },
    fetchStateData: async () => {
        const state = get();
        if (state.stateData.length) return state.stateData;
        set({ stateLoading: true });
        try {
            const result = await fetchStateData();
            set({ stateData: result });
        } catch (error) {
            console.error('Failed to fetch state data:', error);
        } finally {
            set({ stateLoading: false });
        }
    },
}));

export default useStore;
