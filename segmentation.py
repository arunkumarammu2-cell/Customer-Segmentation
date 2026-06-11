from flask import Blueprint, request, jsonify
from models.customer import Customer
from database.db import db
from clustering.models import run_clustering
import pandas as pd

segmentation_bp = Blueprint('segmentation', __name__)

@segmentation_bp.route('/run', methods=['POST'])
def perform_segmentation():
    data = request.get_json() or {}
    algorithm = data.get('algorithm', 'kmeans')
    n_clusters = int(data.get('n_clusters', 4))
    
    customers = Customer.query.all()
    if not customers:
        return jsonify({'error': 'No data available to segment. Please upload data first.'}), 400
        
    df = pd.DataFrame([c.to_dict() for c in customers])
    
    try:
        labels, pca_x, pca_y = run_clustering(df, algorithm=algorithm, n_clusters=n_clusters)
        
        # Map labels to logical names
        cluster_names = {
            0: "Regular Buyers",
            1: "Premium Customers",
            2: "Potential Customers",
            3: "Inactive Users",
            4: "High Risk Customers",
            5: "VIP Customers"
        }
        
        # Update db
        for idx, customer in enumerate(customers):
            # Give unmapped clusters a default generic name
            # Handle DBSCAN noise (-1)
            if labels[idx] == -1:
                customer.segment = "Outliers"
            else:
                customer.segment = cluster_names.get(labels[idx], f"Cluster {labels[idx]}")
            customer.pca_x = pca_x[idx]
            customer.pca_y = pca_y[idx]
            
        db.session.commit()
        
        return jsonify({'message': f'Segmentation completed successfully using {algorithm}'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
