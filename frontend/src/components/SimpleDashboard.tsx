import React from 'react';

const SimpleDashboard: React.FC = () => {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: '#333', marginBottom: '20px' }}>AI Traffic Violation System</h1>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '20px', 
        marginBottom: '30px' 
      }}>
        <div style={{ 
          backgroundColor: '#f0f9ff', 
          padding: '20px', 
          borderRadius: '8px',
          border: '1px solid #0ea5e9'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#0c4a6e' }}>Total Violations</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '0', color: '#0ea5e9' }}>0</p>
        </div>
        
        <div style={{ 
          backgroundColor: '#fef2f2', 
          padding: '20px', 
          borderRadius: '8px',
          border: '1px solid #ef4444'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#7f1d1d' }}>High Risk Areas</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '0', color: '#ef4444' }}>0</p>
        </div>
        
        <div style={{ 
          backgroundColor: '#f0fdf4', 
          padding: '20px', 
          borderRadius: '8px',
          border: '1px solid #22c55e'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#14532d' }}>Revenue Generated</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '0', color: '#22c55e' }}>$0</p>
        </div>
        
        <div style={{ 
          backgroundColor: '#faf5ff', 
          padding: '20px', 
          borderRadius: '8px',
          border: '1px solid #a855f7'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#581c87' }}>Average Fine</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '0', color: '#a855f7' }}>$0</p>
        </div>
      </div>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '20px' 
      }}>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <h2 style={{ margin: '0 0 15px 0', color: '#333' }}>Violations Overview</h2>
          <p style={{ color: '#666', textAlign: 'center', padding: '40px 0' }}>
            No data available - Charts will appear here when data is loaded
          </p>
        </div>
        
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <h2 style={{ margin: '0 0 15px 0', color: '#333' }}>AI Insights</h2>
          <p style={{ color: '#666', textAlign: 'center', padding: '40px 0' }}>
            AI insights will appear here when connected to backend
          </p>
        </div>
      </div>
      
      <div style={{ marginTop: '20px', textAlign: 'center', color: '#666' }}>
        <p>🚦 AI Smart Traffic Violation & Risk Analysis System</p>
        <p style={{ fontSize: '14px', marginTop: '5px' }}>
          Frontend: React + TypeScript | Backend: Node.js + Express | Database: MongoDB
        </p>
      </div>
    </div>
  );
};

export default SimpleDashboard;
