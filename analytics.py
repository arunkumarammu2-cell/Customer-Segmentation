from flask import Blueprint, jsonify
from models.customer import Customer
from database.db import db
from sqlalchemy import func

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/kpi', methods=['GET'])
def get_kpis():
    total_customers = Customer.query.count()
    if total_customers == 0:
        return jsonify({'error': 'No data available'}), 404
        
    avg_spending = db.session.query(func.avg(Customer.spending_score)).scalar() or 0
    avg_income = db.session.query(func.avg(Customer.annual_income)).scalar() or 0
    avg_order_value = db.session.query(func.avg(Customer.avg_order_value)).scalar() or 0
    
    # Segment distribution
    segments_query = db.session.query(Customer.segment, func.count(Customer.id)).group_by(Customer.segment).all()
    segments = {s[0] or "Unsegmented": s[1] for s in segments_query}
    
    return jsonify({
        'kpis': {
            'total_customers': total_customers,
            'avg_spending_score': round(avg_spending, 2),
            'avg_annual_income': round(avg_income, 2),
            'avg_order_value': round(avg_order_value, 2),
            'segment_count': len(segments_query)
        },
        'segments': segments
    }), 200

@analytics_bp.route('/data', methods=['GET'])
def get_data():
    customers = Customer.query.all()
    return jsonify([c.to_dict() for c in customers]), 200
