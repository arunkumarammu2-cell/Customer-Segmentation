from sklearn.cluster import KMeans, DBSCAN, AgglomerativeClustering
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
import pandas as pd
import numpy as np

def run_clustering(df, algorithm='kmeans', n_clusters=4, eps=0.5, min_samples=5):
    """
    Runs clustering on numeric data in the provided dataframe.
    Returns the labels and the PCA 2D coordinates.
    """
    # Select numeric columns for clustering
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    # Exclude IDs or irrelevant columns
    cols_to_drop = [col for col in numeric_cols if 'id' in col.lower() or 'score' in col.lower() and 'spending' not in col.lower()]
    features = df.drop(columns=cols_to_drop, errors='ignore').select_dtypes(include=[np.number]).fillna(0)
    
    if features.empty:
        return [], [], []

    scaler = StandardScaler()
    scaled_features = scaler.fit_transform(features)
    
    if algorithm == 'kmeans':
        model = KMeans(n_clusters=n_clusters, random_state=42)
        labels = model.fit_predict(scaled_features)
    elif algorithm == 'dbscan':
        model = DBSCAN(eps=eps, min_samples=min_samples)
        labels = model.fit_predict(scaled_features)
    elif algorithm == 'hierarchical':
        model = AgglomerativeClustering(n_clusters=n_clusters)
        labels = model.fit_predict(scaled_features)
    else:
        labels = np.zeros(len(df))
        
    # Run PCA for 2D visualization
    pca = PCA(n_components=2)
    pca_result = pca.fit_transform(scaled_features)
    
    return labels.tolist(), pca_result[:, 0].tolist(), pca_result[:, 1].tolist()
