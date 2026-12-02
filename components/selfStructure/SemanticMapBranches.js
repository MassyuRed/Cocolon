import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { relationEndpoints } from './SemanticMapDiagram';
import { isDirectionalChoiceRelation } from './semanticMapContract';

export default function SemanticMapBranches({ projection, nodeRefs, styles, choose }) {
  const [trail, setTrail] = useState([]);
  const nodes = new Map(projection.nodes.map(node => [node.node_ref, node]));
  const roots = projection.accessibility_linear_order.filter(ref => nodeRefs.includes(ref));
  const branchPoints = new Set();
  for (const edge of projection.edges) {
    if (isDirectionalChoiceRelation(edge, nodes.get(edge.from_ref), nodes.get(edge.to_ref))) {
      branchPoints.add(edge.from_ref);
    }
  }
  const orderedRoots = [...roots.filter(ref => branchPoints.has(ref)), ...roots.filter(ref => !branchPoints.has(ref))];
  const activeRoot = trail[0];
  const activeRef = trail[trail.length - 1];
  const activeNode = nodes.get(activeRef);
  const previousNode = nodes.get(trail[trail.length - 2]);
  const currentEdges = projection.edges.filter(edge => edge.from_ref === activeRef || edge.to_ref === activeRef);

  return <View testID="semantic-map-branches" style={styles.linear}>
    <Text accessibilityRole="header" style={styles.eyebrow}>項目ごとの関係</Text>
    {orderedRoots.map(ref => {
      const node = nodes.get(ref);
      const expanded = activeRoot === ref;
      return <View key={ref}>
        <TouchableOpacity testID={`semantic-branch-${ref}`} accessibilityRole="button"
          accessibilityLabel={node.title} accessibilityState={{ expanded }}
          style={styles.linearItem} onPress={() => setTrail(expanded ? [] : [ref])}>
          <Text style={styles.sectionTitle}>{node.title}</Text>
        </TouchableOpacity>
        {expanded && activeNode ? <View style={styles.branch}>
          {previousNode ? <TouchableOpacity testID="semantic-branch-back" accessibilityRole="button"
            style={styles.secondaryAction} onPress={() => setTrail(previous => previous.slice(0, -1))}>
            <Text style={styles.actionLabel}>{`「${previousNode.title}」に戻る`}</Text>
          </TouchableOpacity> : null}
          <TouchableOpacity testID={`semantic-branch-detail-${activeRef}`} accessibilityRole="button"
            accessibilityLabel={`${activeNode.title}の詳しい説明を開く`}
            style={styles.secondaryAction} onPress={() => choose('node', activeRef)}>
            <Text style={styles.actionLabel}>{`「${activeNode.title}」を詳しく見る`}</Text>
          </TouchableOpacity>
          {currentEdges.map(edge => {
            const otherRef = edge.from_ref === activeRef ? edge.to_ref : edge.from_ref;
            const other = nodes.get(otherRef);
            const endpoints = relationEndpoints(edge, projection.nodes, 'と');
            const openDestination = () => setTrail(previous => {
              const existing = previous.indexOf(otherRef);
              return existing < 0 ? [...previous, otherRef] : previous.slice(0, existing + 1);
            });
            return <View key={edge.edge_ref} style={styles.linearItem}>
              <TouchableOpacity testID={`semantic-branch-relation-${edge.edge_ref}`} accessibilityRole="button"
                accessibilityLabel={`${endpoints}。${edge.label}。関係の説明を開く`}
                style={styles.secondaryAction} onPress={() => choose('edge', edge.edge_ref)}>
                <Text style={styles.body}>{edge.label}</Text>
                <Text style={styles.context}>{endpoints}</Text>
              </TouchableOpacity>
              <TouchableOpacity testID={`semantic-branch-destination-${edge.edge_ref}`} accessibilityRole="button"
                style={styles.secondaryAction} onPress={openDestination}>
                <Text style={styles.actionLabel}>{`「${other.title}」の関係を見る`}</Text>
              </TouchableOpacity>
            </View>;
          })}
        </View> : null}
      </View>;
    })}
  </View>;
}
