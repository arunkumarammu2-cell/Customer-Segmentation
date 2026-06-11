from flask import Blueprint, request, jsonify, current_app
import os
import pandas as pd
from werkzeug.utils import secure_filename
from database.db import db
from models.customer import Customer
import json

upload_bp = Blueprint('upload', __name__)

ALLOWED_EXTENSIONS = {'csv', 'xlsx'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@upload_bp.route('/', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part in request'}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
        
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        try:
            if filename.endswith('.csv'):
                df = pd.read_csv(filepath)
            else:
                df = pd.read_excel(filepath)
                
            # Basic validation
            expected_columns = ['Customer_ID', 'Name', 'Age', 'Gender', 'City', 'Annual_Income', 'Spending_Score']
            missing_cols = [col for col in expected_columns if col not in df.columns]
            if missing_cols:
                return jsonify({'error': f'Missing required columns: {", ".join(missing_cols)}'}), 400
                
            # Clear existing data for fresh upload
            Customer.query.delete()
            
            # Fill NaNs with appropriate defaults or None
            df = df.replace({pd.NA: None, float('nan'): None})
            
            customers_to_add = []
            for _, row in df.iterrows():
                customer = Customer(
                    customer_id=str(row.get('Customer_ID', '')),
                    name=row.get('Name'),
                    age=row.get('Age') if pd.notnull(row.get('Age')) else None,
                    gender=row.get('Gender'),
                    city=row.get('City'),
                    occupation=row.get('Occupation'),
                    annual_income=row.get('Annual_Income') if pd.notnull(row.get('Annual_Income')) else None,
                    spending_score=row.get('Spending_Score') if pd.notnull(row.get('Spending_Score')) else None,
                    purchase_frequency=row.get('Purchase_Frequency') if pd.notnull(row.get('Purchase_Frequency')) else None,
                    order_count=row.get('Order_Count') if pd.notnull(row.get('Order_Count')) else None,
                    avg_order_value=row.get('Avg_Order_Value') if pd.notnull(row.get('Avg_Order_Value')) else None,
                    product_category=row.get('Product_Category'),
                    membership_type=row.get('Membership_Type'),
                    last_purchase_date=row.get('Last_Purchase_Date'),
                    engagement_score=row.get('Engagement_Score') if pd.notnull(row.get('Engagement_Score')) else None,
                )
                customers_to_add.append(customer)
                
            db.session.bulk_save_objects(customers_to_add)
            db.session.commit()
            
            # Validation Report
            total_rows = len(df)
            duplicates = int(df.duplicated(subset=['Customer_ID']).sum())
            missing_data_count = int(df.isnull().sum().sum())
            
            return jsonify({
                'message': 'File uploaded and processed successfully',
                'summary': {
                    'total_records': total_rows,
                    'duplicates_found': duplicates,
                    'missing_values': missing_data_count
                }
            }), 200
            
        except Exception as e:
            db.session.rollback()
            return jsonify({'error': f'Error processing file: {str(e)}'}), 500
            
    return jsonify({'error': 'Invalid file type'}), 400
