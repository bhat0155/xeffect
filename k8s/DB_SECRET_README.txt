k8s/20-db.yaml reads the Postgres password from a Secret named xeffect-db-secret.
Create it before applying 20-db.yaml:

kubectl -n xeffect create secret generic xeffect-db-secret --from-literal=POSTGRES_PASSWORD=<choose-a-password>

The backend connects with DATABASE_URL from the xeffect-secrets Secret, so use the same
password in that connection string:

postgresql://xeffect:<choose-a-password>@db-svc:5432/xeffect
