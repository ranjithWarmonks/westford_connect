import React, { useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { AppLayoutContext } from '../components/layout/AppLayout';

const Dashboard: React.FC = () => {
    const { setPageTitle } = useOutletContext<AppLayoutContext>();

    useEffect(() => {
        setPageTitle('Dashboard');
    }, [setPageTitle]);

    return (
        <h1>Dashboard</h1>
    );
};

export default Dashboard;