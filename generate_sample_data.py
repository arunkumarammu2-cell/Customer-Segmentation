import pandas as pd
import numpy as np
import os
import random

def generate_data(num_samples=200):
    np.random.seed(42)
    random.seed(42)
    
    data = []
    for i in range(num_samples):
        # We'll create distinct clusters
        cluster = np.random.choice([0, 1, 2, 3, 4])
        
        if cluster == 0:
            # High income, High spending (Premium)
            income = np.random.normal(85000, 10000)
            spending = np.random.normal(85, 10)
            age = np.random.normal(35, 5)
        elif cluster == 1:
            # Low income, High spending (Potential/High Risk)
            income = np.random.normal(30000, 8000)
            spending = np.random.normal(80, 12)
            age = np.random.normal(25, 4)
        elif cluster == 2:
            # High income, Low spending (Inactive)
            income = np.random.normal(80000, 12000)
            spending = np.random.normal(20, 8)
            age = np.random.normal(50, 6)
        elif cluster == 3:
            # Low income, Low spending (Regular/Occasional)
            income = np.random.normal(35000, 10000)
            spending = np.random.normal(25, 10)
            age = np.random.normal(45, 8)
        else:
            # Average
            income = np.random.normal(55000, 15000)
            spending = np.random.normal(50, 15)
            age = np.random.normal(40, 10)
            
        income = max(15000, min(150000, income))
        spending = max(1, min(100, spending))
        age = max(18, min(80, int(age)))
        
        gender = np.random.choice(['Male', 'Female'], p=[0.45, 0.55])
        city = np.random.choice(['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'])
        
        data.append({
            'Customer_ID': f'CUST{i+1000:04d}',
            'Name': f'Customer {i+1}',
            'Age': int(age),
            'Gender': gender,
            'City': city,
            'Occupation': np.random.choice(['Engineer', 'Teacher', 'Doctor', 'Artist', 'Manager', 'Retired']),
            'Annual_Income': round(income, 2),
            'Spending_Score': round(spending, 2),
            'Purchase_Frequency': int(np.random.normal(15, 5)),
            'Order_Count': int(np.random.normal(20, 8)),
            'Avg_Order_Value': round(np.random.normal(120, 30), 2),
            'Product_Category': np.random.choice(['Electronics', 'Clothing', 'Home', 'Beauty', 'Sports']),
            'Membership_Type': np.random.choice(['Basic', 'Silver', 'Gold', 'Platinum']),
            'Engagement_Score': round(np.random.uniform(0, 100), 2)
        })
        
    df = pd.DataFrame(data)
    os.makedirs('data', exist_ok=True)
    df.to_csv('data/sample_customers.csv', index=False)
    print("Sample data generated at data/sample_customers.csv")

if __name__ == '__main__':
    generate_data(500)
