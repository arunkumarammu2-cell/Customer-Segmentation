from database.db import db

class Customer(db.Model):
    __tablename__ = 'customers'
    
    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.String(50), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=True)
    age = db.Column(db.Integer, nullable=True)
    gender = db.Column(db.String(20), nullable=True)
    city = db.Column(db.String(100), nullable=True)
    occupation = db.Column(db.String(100), nullable=True)
    annual_income = db.Column(db.Float, nullable=True)
    spending_score = db.Column(db.Float, nullable=True)
    purchase_frequency = db.Column(db.Integer, nullable=True)
    order_count = db.Column(db.Integer, nullable=True)
    avg_order_value = db.Column(db.Float, nullable=True)
    product_category = db.Column(db.String(100), nullable=True)
    membership_type = db.Column(db.String(50), nullable=True)
    last_purchase_date = db.Column(db.String(50), nullable=True)
    engagement_score = db.Column(db.Float, nullable=True)
    
    # Computed Features
    customer_lifetime_value = db.Column(db.Float, nullable=True)
    retention_rate = db.Column(db.Float, nullable=True)
    customer_score = db.Column(db.Float, nullable=True)
    
    # Segmentation
    segment = db.Column(db.String(50), nullable=True)
    pca_x = db.Column(db.Float, nullable=True)
    pca_y = db.Column(db.Float, nullable=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'customer_id': self.customer_id,
            'name': self.name,
            'age': self.age,
            'gender': self.gender,
            'city': self.city,
            'occupation': self.occupation,
            'annual_income': self.annual_income,
            'spending_score': self.spending_score,
            'purchase_frequency': self.purchase_frequency,
            'order_count': self.order_count,
            'avg_order_value': self.avg_order_value,
            'product_category': self.product_category,
            'membership_type': self.membership_type,
            'last_purchase_date': self.last_purchase_date,
            'engagement_score': self.engagement_score,
            'customer_lifetime_value': self.customer_lifetime_value,
            'retention_rate': self.retention_rate,
            'customer_score': self.customer_score,
            'segment': self.segment,
            'pca_x': self.pca_x,
            'pca_y': self.pca_y
        }
