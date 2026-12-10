# Contrat de non-régression

Avant toute livraison :

1. `npm test` doit réussir.
2. Les cinq emplacements d'équipement fonctionnent.
3. Une quête acceptée, terminée et réclamée permet d'en accepter une autre.
4. Un coffre ne peut pas être réclamé deux fois.
5. Vente et réparation conservent les bons objets et montants.
6. Le boss donne sa récompense puis ouvre l'étage suivant.
7. L'import/export JSON est testé avec un catalogue valide et un catalogue invalide.
8. Les graphismes, la carte, le journal et les quatre panneaux restent présents.
9. Les sauvegardes sont versionnées et une sauvegarde ancienne ne doit jamais être écrasée silencieusement.

État V0.30 : points 1 à 5 couverts partiellement par tests unitaires ; les autres sont des tests d'intégration à créer.
